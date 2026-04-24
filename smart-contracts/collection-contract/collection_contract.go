package main

import (
	"encoding/json"
	"fmt"
	"time"

	"github.com/hyperledger/fabric-contract-api-go/contractapi"
)

// CollectionContract provides functions for managing collection events
type CollectionContract struct {
	contractapi.Contract
}

// CollectionEvent represents a herb collection event with GPS data
type CollectionEvent struct {
	ID                string    `json:"id"`
	CollectorID       string    `json:"collectorId"`
	Species           string    `json:"species"`
	CommonName        string    `json:"commonName"`
	ScientificName    string    `json:"scientificName"`
	Latitude          float64   `json:"latitude"`
	Longitude         float64   `json:"longitude"`
	Altitude          float64   `json:"altitude"`
	CollectionDate    time.Time `json:"collectionDate"`
	Quantity          float64   `json:"quantity"`
	Unit              string    `json:"unit"`
	QualityGrade      string    `json:"qualityGrade"`
	HarvestMethod     string    `json:"harvestMethod"`
	EnvironmentalData struct {
		Temperature float64 `json:"temperature"`
		Humidity    float64 `json:"humidity"`
		SoilType    string  `json:"soilType"`
		Weather     string  `json:"weather"`
	} `json:"environmentalData"`
	Certification struct {
		IsOrganic     bool   `json:"isOrganic"`
		Certification string `json:"certification"`
		ExpiryDate    string `json:"expiryDate"`
	} `json:"certification"`
	Images        []string  `json:"images"`
	Notes         string    `json:"notes"`
	Status        string    `json:"status"`
	CreatedAt     time.Time `json:"createdAt"`
	UpdatedAt     time.Time `json:"updatedAt"`
	TransactionID string    `json:"transactionId"`
}

// CollectionQueryResult represents the result of a collection query
type CollectionQueryResult struct {
	Key    string           `json:"Key"`
	Record *CollectionEvent `json:"Record"`
}

// CreateCollectionEvent creates a new collection event
func (cc *CollectionContract) CreateCollectionEvent(ctx contractapi.TransactionContextInterface, collectionEventJSON string) error {
	var collectionEvent CollectionEvent
	err := json.Unmarshal([]byte(collectionEventJSON), &collectionEvent)
	if err != nil {
		return fmt.Errorf("failed to unmarshal collection event: %v", err)
	}

	// Validate required fields
	if collectionEvent.ID == "" {
		return fmt.Errorf("collection event ID is required")
	}
	if collectionEvent.CollectorID == "" {
		return fmt.Errorf("collector ID is required")
	}
	if collectionEvent.Species == "" {
		return fmt.Errorf("species is required")
	}

	// Validate GPS coordinates
	if collectionEvent.Latitude < -90 || collectionEvent.Latitude > 90 {
		return fmt.Errorf("invalid latitude: must be between -90 and 90")
	}
	if collectionEvent.Longitude < -180 || collectionEvent.Longitude > 180 {
		return fmt.Errorf("invalid longitude: must be between -180 and 180")
	}

	// Check if collection event already exists
	existing, err := ctx.GetStub().GetState(collectionEvent.ID)
	if err != nil {
		return fmt.Errorf("failed to read from world state: %v", err)
	}
	if existing != nil {
		return fmt.Errorf("collection event %s already exists", collectionEvent.ID)
	}

	// Set timestamps using Fabric tx timestamp for determinism across endorsers
	txTime, err := cc.txTimestamp(ctx)
	if err != nil {
		return fmt.Errorf("failed to get tx timestamp: %v", err)
	}
	collectionEvent.CreatedAt = txTime
	collectionEvent.UpdatedAt = txTime
	collectionEvent.Status = "COLLECTED"
	collectionEvent.TransactionID = ctx.GetStub().GetTxID()

	// Validate geo-fencing rules (example: check if within approved harvesting zones)
	if !cc.validateGeoFencing(collectionEvent.Latitude, collectionEvent.Longitude) {
		return fmt.Errorf("collection location is not within approved harvesting zones")
	}

	// Validate seasonal restrictions
	if !cc.validateSeasonalRestrictions(collectionEvent.Species, collectionEvent.CollectionDate) {
		return fmt.Errorf("collection is not allowed during this season for species %s", collectionEvent.Species)
	}

	// Store collection event
	collectionEventBytes, err := json.Marshal(collectionEvent)
	if err != nil {
		return fmt.Errorf("failed to marshal collection event: %v", err)
	}

	return ctx.GetStub().PutState(collectionEvent.ID, collectionEventBytes)
}

// GetCollectionEvent retrieves a collection event by ID
func (cc *CollectionContract) GetCollectionEvent(ctx contractapi.TransactionContextInterface, collectionEventID string) (*CollectionEvent, error) {
	collectionEventBytes, err := ctx.GetStub().GetState(collectionEventID)
	if err != nil {
		return nil, fmt.Errorf("failed to read from world state: %v", err)
	}
	if collectionEventBytes == nil {
		return nil, fmt.Errorf("collection event %s does not exist", collectionEventID)
	}

	var collectionEvent CollectionEvent
	err = json.Unmarshal(collectionEventBytes, &collectionEvent)
	if err != nil {
		return nil, fmt.Errorf("failed to unmarshal collection event: %v", err)
	}

	return &collectionEvent, nil
}

// GetAllCollectionEvents retrieves all collection events
func (cc *CollectionContract) GetAllCollectionEvents(ctx contractapi.TransactionContextInterface) ([]*CollectionQueryResult, error) {
	startKey := ""
	endKey := ""

	resultsIterator, err := ctx.GetStub().GetStateByRange(startKey, endKey)
	if err != nil {
		return nil, err
	}
	defer resultsIterator.Close()

	var results []*CollectionQueryResult
	for resultsIterator.HasNext() {
		queryResponse, err := resultsIterator.Next()
		if err != nil {
			return nil, err
		}

		var collectionEvent CollectionEvent
		err = json.Unmarshal(queryResponse.Value, &collectionEvent)
		if err != nil {
			return nil, err
		}

		queryResult := CollectionQueryResult{Key: queryResponse.Key, Record: &collectionEvent}
		results = append(results, &queryResult)
	}

	return results, nil
}

// GetCollectionEventsByCollector retrieves collection events by collector ID
func (cc *CollectionContract) GetCollectionEventsByCollector(ctx contractapi.TransactionContextInterface, collectorID string) ([]*CollectionQueryResult, error) {
	queryString := fmt.Sprintf(`{"selector":{"collectorId":"%s"}}`, collectorID)
	return cc.getQueryResultForQueryString(ctx, queryString)
}

// GetCollectionEventsBySpecies retrieves collection events by species
func (cc *CollectionContract) GetCollectionEventsBySpecies(ctx contractapi.TransactionContextInterface, species string) ([]*CollectionQueryResult, error) {
	queryString := fmt.Sprintf(`{"selector":{"species":"%s"}}`, species)
	return cc.getQueryResultForQueryString(ctx, queryString)
}

// GetCollectionEventsByLocation retrieves collection events within a geographic area
func (cc *CollectionContract) GetCollectionEventsByLocation(ctx contractapi.TransactionContextInterface, minLat, maxLat, minLon, maxLon float64) ([]*CollectionQueryResult, error) {
	queryString := fmt.Sprintf(`{
		"selector": {
			"latitude": {"$gte": %f, "$lte": %f},
			"longitude": {"$gte": %f, "$lte": %f}
		}
	}`, minLat, maxLat, minLon, maxLon)
	return cc.getQueryResultForQueryString(ctx, queryString)
}

// UpdateCollectionEventStatus updates the status of a collection event
func (cc *CollectionContract) UpdateCollectionEventStatus(ctx contractapi.TransactionContextInterface, collectionEventID, status string) error {
	collectionEvent, err := cc.GetCollectionEvent(ctx, collectionEventID)
	if err != nil {
		return err
	}

	collectionEvent.Status = status
	txTime, err := cc.txTimestamp(ctx)
	if err != nil {
		return fmt.Errorf("failed to get tx timestamp: %v", err)
	}
	collectionEvent.UpdatedAt = txTime

	collectionEventBytes, err := json.Marshal(collectionEvent)
	if err != nil {
		return fmt.Errorf("failed to marshal collection event: %v", err)
	}

	return ctx.GetStub().PutState(collectionEventID, collectionEventBytes)
}

// validateGeoFencing validates if the collection location is within approved zones
func (cc *CollectionContract) validateGeoFencing(latitude, longitude float64) bool {
	// Example geo-fencing validation
	// In a real implementation, this would check against a database of approved zones
	// For demo purposes, we'll allow collections within India's boundaries
	indiaMinLat := 6.0
	indiaMaxLat := 37.0
	indiaMinLon := 68.0
	indiaMaxLon := 97.0

	return latitude >= indiaMinLat && latitude <= indiaMaxLat &&
		longitude >= indiaMinLon && longitude <= indiaMaxLon
}

// validateSeasonalRestrictions validates if collection is allowed during the current season
func (cc *CollectionContract) validateSeasonalRestrictions(species string, collectionDate time.Time) bool {
	// Example seasonal validation
	// In a real implementation, this would check against species-specific seasonal rules
	month := collectionDate.Month()

	// Example: Some species should not be collected during monsoon (June-September)
	if month >= 6 && month <= 9 {
		// Check if species is restricted during monsoon
		monsoonRestrictedSpecies := []string{"ashwagandha", "brahmi", "tulsi"}
		for _, restrictedSpecies := range monsoonRestrictedSpecies {
			if species == restrictedSpecies {
				return false
			}
		}
	}

	return true
}

// getQueryResultForQueryString executes a query and returns results
func (cc *CollectionContract) getQueryResultForQueryString(ctx contractapi.TransactionContextInterface, queryString string) ([]*CollectionQueryResult, error) {
	resultsIterator, err := ctx.GetStub().GetQueryResult(queryString)
	if err != nil {
		return nil, err
	}
	defer resultsIterator.Close()

	var results []*CollectionQueryResult
	for resultsIterator.HasNext() {
		queryResponse, err := resultsIterator.Next()
		if err != nil {
			return nil, err
		}

		var collectionEvent CollectionEvent
		err = json.Unmarshal(queryResponse.Value, &collectionEvent)
		if err != nil {
			return nil, err
		}

		queryResult := CollectionQueryResult{Key: queryResponse.Key, Record: &collectionEvent}
		results = append(results, &queryResult)
	}

	return results, nil
}

// txTimestamp returns the Fabric transaction timestamp as time.Time in UTC
func (cc *CollectionContract) txTimestamp(ctx contractapi.TransactionContextInterface) (time.Time, error) {
	ts, err := ctx.GetStub().GetTxTimestamp()
	if err != nil {
		return time.Time{}, err
	}
	// Convert protobuf Timestamp to time.Time
	t := time.Unix(ts.Seconds, int64(ts.Nanos)).UTC()
	return t, nil
}

// GetCollectionStats returns statistics about collections
func (cc *CollectionContract) GetCollectionStats(ctx contractapi.TransactionContextInterface) (map[string]interface{}, error) {
	allCollections, err := cc.GetAllCollectionEvents(ctx)
	if err != nil {
		return nil, err
	}

	stats := map[string]interface{}{
		"totalCollections": len(allCollections),
		"speciesCount":     make(map[string]int),
		"collectorCount":   make(map[string]int),
		"statusCount":      make(map[string]int),
	}

	for _, collection := range allCollections {
		// Count by species
		speciesCount := stats["speciesCount"].(map[string]int)
		speciesCount[collection.Record.Species]++

		// Count by collector
		collectorCount := stats["collectorCount"].(map[string]int)
		collectorCount[collection.Record.CollectorID]++

		// Count by status
		statusCount := stats["statusCount"].(map[string]int)
		statusCount[collection.Record.Status]++
	}

	return stats, nil
}

func main() {
	collectionContract, err := contractapi.NewChaincode(&CollectionContract{})
	if err != nil {
		fmt.Printf("Error creating collection contract: %v", err)
		return
	}

	if err := collectionContract.Start(); err != nil {
		fmt.Printf("Error starting collection contract: %v", err)
	}
}
