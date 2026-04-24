package main

import (
	"encoding/json"
	"fmt"
	"time"

	"github.com/hyperledger/fabric-contract-api-go/contractapi"
)

// ProvenanceContract provides functions for managing complete supply chain provenance
type ProvenanceContract struct {
	contractapi.Contract
}

// Provenance represents the complete supply chain provenance of a product
type Provenance struct {
	ID                string   `json:"id"`
	ProductID         string   `json:"productId"`
	QRCode            string   `json:"qrCode"`
	CollectionEventID string   `json:"collectionEventId"`
	ProcessingSteps   []string `json:"processingSteps"` // Array of processing step IDs
	QualityTests      []string `json:"qualityTests"`    // Array of quality test IDs
	FinalProduct      struct {
		ProductName     string    `json:"productName"`
		BatchNumber     string    `json:"batchNumber"`
		LotNumber       string    `json:"lotNumber"`
		ManufactureDate time.Time `json:"manufactureDate"`
		ExpiryDate      time.Time `json:"expiryDate"`
		Quantity        float64   `json:"quantity"`
		Unit            string    `json:"unit"`
		Packaging       struct {
			Type     string `json:"type"`
			Material string `json:"material"`
			Size     string `json:"size"`
			Label    string `json:"label"`
		} `json:"packaging"`
	} `json:"finalProduct"`
	SupplyChain struct {
		Collection struct {
			CollectorID   string `json:"collectorId"`
			CollectorName string `json:"collectorName"`
			Location      struct {
				Latitude  float64 `json:"latitude"`
				Longitude float64 `json:"longitude"`
				Address   string  `json:"address"`
				Region    string  `json:"region"`
			} `json:"location"`
			CollectionDate time.Time `json:"collectionDate"`
			Species        string    `json:"species"`
			Quantity       float64   `json:"quantity"`
		} `json:"collection"`
		Processing []struct {
			ProcessorID   string    `json:"processorId"`
			ProcessorName string    `json:"processorName"`
			StepType      string    `json:"stepType"`
			ProcessDate   time.Time `json:"processDate"`
			Location      string    `json:"location"`
		} `json:"processing"`
		Quality []struct {
			LabID    string    `json:"labId"`
			LabName  string    `json:"labName"`
			TestType string    `json:"testType"`
			TestDate time.Time `json:"testDate"`
			Passed   bool      `json:"passed"`
			Grade    string    `json:"grade"`
		} `json:"quality"`
	} `json:"supplyChain"`
	Compliance struct {
		OrganicCertification bool     `json:"organicCertification"`
		FairTrade            bool     `json:"fairTrade"`
		Sustainability       bool     `json:"sustainability"`
		RegulatoryCompliance bool     `json:"regulatoryCompliance"`
		Certifications       []string `json:"certifications"`
	} `json:"compliance"`
	Traceability struct {
		ChainOfCustody []struct {
			From         string    `json:"from"`
			To           string    `json:"to"`
			TransferDate time.Time `json:"transferDate"`
			Location     string    `json:"location"`
			Conditions   string    `json:"conditions"`
		} `json:"chainOfCustody"`
		StorageConditions []struct {
			Location    string    `json:"location"`
			Temperature float64   `json:"temperature"`
			Humidity    float64   `json:"humidity"`
			Duration    int       `json:"duration"` // in hours
			StartDate   time.Time `json:"startDate"`
		} `json:"storageConditions"`
	} `json:"traceability"`
	Status        string    `json:"status"`
	CreatedAt     time.Time `json:"createdAt"`
	UpdatedAt     time.Time `json:"updatedAt"`
	TransactionID string    `json:"transactionId"`
}

// ProvenanceQueryResult represents the result of a provenance query
type ProvenanceQueryResult struct {
	Key    string      `json:"Key"`
	Record *Provenance `json:"Record"`
}

// CreateProvenance creates a new provenance record
func (pc *ProvenanceContract) CreateProvenance(ctx contractapi.TransactionContextInterface, provenanceJSON string) error {
	var provenance Provenance
	err := json.Unmarshal([]byte(provenanceJSON), &provenance)
	if err != nil {
		return fmt.Errorf("failed to unmarshal provenance: %v", err)
	}

	// Validate required fields
	if provenance.ID == "" {
		return fmt.Errorf("provenance ID is required")
	}
	if provenance.ProductID == "" {
		return fmt.Errorf("product ID is required")
	}
	if provenance.CollectionEventID == "" {
		return fmt.Errorf("collection event ID is required")
	}

	// Check if provenance already exists
	existing, err := ctx.GetStub().GetState(provenance.ID)
	if err != nil {
		return fmt.Errorf("failed to read from world state: %v", err)
	}
	if existing != nil {
		return fmt.Errorf("provenance %s already exists", provenance.ID)
	}

	// Set timestamps using Fabric tx timestamp for determinism across endorsers
	txTime, err := pc.txTimestamp(ctx)
	if err != nil {
		return fmt.Errorf("failed to get tx timestamp: %v", err)
	}
	provenance.CreatedAt = txTime
	provenance.UpdatedAt = txTime
	provenance.Status = "ACTIVE"
	provenance.TransactionID = ctx.GetStub().GetTxID()

	// Generate QR code if not provided
	if provenance.QRCode == "" {
		qrCode, err := pc.generateQRCode(ctx, provenance.ProductID)
		if err != nil {
			return fmt.Errorf("failed to generate QR code: %v", err)
		}
		provenance.QRCode = qrCode
	}

	// Store provenance
	provenanceBytes, err := json.Marshal(provenance)
	if err != nil {
		return fmt.Errorf("failed to marshal provenance: %v", err)
	}

	return ctx.GetStub().PutState(provenance.ID, provenanceBytes)
}

// GetProvenance retrieves a provenance record by ID
func (pc *ProvenanceContract) GetProvenance(ctx contractapi.TransactionContextInterface, provenanceID string) (*Provenance, error) {
	provenanceBytes, err := ctx.GetStub().GetState(provenanceID)
	if err != nil {
		return nil, fmt.Errorf("failed to read from world state: %v", err)
	}
	if provenanceBytes == nil {
		return nil, fmt.Errorf("provenance %s does not exist", provenanceID)
	}

	var provenance Provenance
	err = json.Unmarshal(provenanceBytes, &provenance)
	if err != nil {
		return nil, fmt.Errorf("failed to unmarshal provenance: %v", err)
	}

	return &provenance, nil
}

// GetProvenanceByQRCode retrieves a provenance record by QR code
func (pc *ProvenanceContract) GetProvenanceByQRCode(ctx contractapi.TransactionContextInterface, qrCode string) (*Provenance, error) {
	queryString := fmt.Sprintf(`{"selector":{"qrCode":"%s"}}`, qrCode)
	results, err := pc.getQueryResultForQueryString(ctx, queryString)
	if err != nil {
		return nil, err
	}
	if len(results) == 0 {
		return nil, fmt.Errorf("provenance with QR code %s does not exist", qrCode)
	}
	return results[0].Record, nil
}

// GetProvenanceByProductID retrieves a provenance record by product ID
func (pc *ProvenanceContract) GetProvenanceByProductID(ctx contractapi.TransactionContextInterface, productID string) (*Provenance, error) {
	queryString := fmt.Sprintf(`{"selector":{"productId":"%s"}}`, productID)
	results, err := pc.getQueryResultForQueryString(ctx, queryString)
	if err != nil {
		return nil, err
	}
	if len(results) == 0 {
		return nil, fmt.Errorf("provenance for product %s does not exist", productID)
	}
	return results[0].Record, nil
}

// GetAllProvenances retrieves all provenance records
func (pc *ProvenanceContract) GetAllProvenances(ctx contractapi.TransactionContextInterface) ([]*ProvenanceQueryResult, error) {
	startKey := ""
	endKey := ""

	resultsIterator, err := ctx.GetStub().GetStateByRange(startKey, endKey)
	if err != nil {
		return nil, err
	}
	defer resultsIterator.Close()

	var results []*ProvenanceQueryResult
	for resultsIterator.HasNext() {
		queryResponse, err := resultsIterator.Next()
		if err != nil {
			return nil, err
		}

		var provenance Provenance
		err = json.Unmarshal(queryResponse.Value, &provenance)
		if err != nil {
			return nil, err
		}

		queryResult := ProvenanceQueryResult{Key: queryResponse.Key, Record: &provenance}
		results = append(results, &queryResult)
	}

	return results, nil
}

// AddProcessingStep adds a processing step to the provenance
func (pc *ProvenanceContract) AddProcessingStep(ctx contractapi.TransactionContextInterface, provenanceID, processingStepID string) error {
	provenance, err := pc.GetProvenance(ctx, provenanceID)
	if err != nil {
		return err
	}

	// Check if processing step already exists
	for _, stepID := range provenance.ProcessingSteps {
		if stepID == processingStepID {
			return fmt.Errorf("processing step %s already exists in provenance", processingStepID)
		}
	}

	provenance.ProcessingSteps = append(provenance.ProcessingSteps, processingStepID)
	txTime, err := pc.txTimestamp(ctx)
	if err != nil {
		return fmt.Errorf("failed to get tx timestamp: %v", err)
	}
	provenance.UpdatedAt = txTime

	provenanceBytes, err := json.Marshal(provenance)
	if err != nil {
		return fmt.Errorf("failed to marshal provenance: %v", err)
	}

	return ctx.GetStub().PutState(provenanceID, provenanceBytes)
}

// AddQualityTest adds a quality test to the provenance
func (pc *ProvenanceContract) AddQualityTest(ctx contractapi.TransactionContextInterface, provenanceID, qualityTestID string) error {
	provenance, err := pc.GetProvenance(ctx, provenanceID)
	if err != nil {
		return err
	}

	// Check if quality test already exists
	for _, testID := range provenance.QualityTests {
		if testID == qualityTestID {
			return fmt.Errorf("quality test %s already exists in provenance", qualityTestID)
		}
	}

	provenance.QualityTests = append(provenance.QualityTests, qualityTestID)
	txTime, err := pc.txTimestamp(ctx)
	if err != nil {
		return fmt.Errorf("failed to get tx timestamp: %v", err)
	}
	provenance.UpdatedAt = txTime

	provenanceBytes, err := json.Marshal(provenance)
	if err != nil {
		return fmt.Errorf("failed to marshal provenance: %v", err)
	}

	return ctx.GetStub().PutState(provenanceID, provenanceBytes)
}

// UpdateCompliance updates the compliance status of a provenance record
func (pc *ProvenanceContract) UpdateCompliance(ctx contractapi.TransactionContextInterface, provenanceID string, compliance map[string]interface{}) error {
	provenance, err := pc.GetProvenance(ctx, provenanceID)
	if err != nil {
		return err
	}

	// Update compliance fields
	if organic, ok := compliance["organicCertification"].(bool); ok {
		provenance.Compliance.OrganicCertification = organic
	}
	if fairTrade, ok := compliance["fairTrade"].(bool); ok {
		provenance.Compliance.FairTrade = fairTrade
	}
	if sustainability, ok := compliance["sustainability"].(bool); ok {
		provenance.Compliance.Sustainability = sustainability
	}
	if regulatory, ok := compliance["regulatoryCompliance"].(bool); ok {
		provenance.Compliance.RegulatoryCompliance = regulatory
	}
	if certifications, ok := compliance["certifications"].([]string); ok {
		provenance.Compliance.Certifications = certifications
	}

	txTime, err := pc.txTimestamp(ctx)
	if err != nil {
		return fmt.Errorf("failed to get tx timestamp: %v", err)
	}
	provenance.UpdatedAt = txTime

	provenanceBytes, err := json.Marshal(provenance)
	if err != nil {
		return fmt.Errorf("failed to marshal provenance: %v", err)
	}

	return ctx.GetStub().PutState(provenanceID, provenanceBytes)
}

// AddChainOfCustody adds a chain of custody entry
func (pc *ProvenanceContract) AddChainOfCustody(ctx contractapi.TransactionContextInterface, provenanceID string, custodyEntry map[string]interface{}) error {
	provenance, err := pc.GetProvenance(ctx, provenanceID)
	if err != nil {
		return err
	}

	// Create new custody entry
	newEntry := struct {
		From         string    `json:"from"`
		To           string    `json:"to"`
		TransferDate time.Time `json:"transferDate"`
		Location     string    `json:"location"`
		Conditions   string    `json:"conditions"`
	}{}

	if from, ok := custodyEntry["from"].(string); ok {
		newEntry.From = from
	}
	if to, ok := custodyEntry["to"].(string); ok {
		newEntry.To = to
	}
	if transferDate, ok := custodyEntry["transferDate"].(time.Time); ok {
		newEntry.TransferDate = transferDate
	} else {
		txTime, err := pc.txTimestamp(ctx)
		if err != nil {
			return fmt.Errorf("failed to get tx timestamp: %v", err)
		}
		newEntry.TransferDate = txTime
	}
	if location, ok := custodyEntry["location"].(string); ok {
		newEntry.Location = location
	}
	if conditions, ok := custodyEntry["conditions"].(string); ok {
		newEntry.Conditions = conditions
	}

	provenance.Traceability.ChainOfCustody = append(provenance.Traceability.ChainOfCustody, newEntry)
	txTime, err := pc.txTimestamp(ctx)
	if err != nil {
		return fmt.Errorf("failed to get tx timestamp: %v", err)
	}
	provenance.UpdatedAt = txTime

	provenanceBytes, err := json.Marshal(provenance)
	if err != nil {
		return fmt.Errorf("failed to marshal provenance: %v", err)
	}

	return ctx.GetStub().PutState(provenanceID, provenanceBytes)
}

// generateQRCode generates a unique QR code for the product
func (pc *ProvenanceContract) generateQRCode(ctx contractapi.TransactionContextInterface, productID string) (string, error) {
	// In a real implementation, this would generate a proper QR code
	// For now, we'll create a simple identifier using transaction timestamp
	txTime, err := pc.txTimestamp(ctx)
	if err != nil {
		return "", fmt.Errorf("failed to get tx timestamp: %v", err)
	}
	return fmt.Sprintf("AYURCHAIN_%s_%d", productID, txTime.Unix()), nil
}

// txTimestamp returns the Fabric transaction timestamp as time.Time in UTC
func (pc *ProvenanceContract) txTimestamp(ctx contractapi.TransactionContextInterface) (time.Time, error) {
	ts, err := ctx.GetStub().GetTxTimestamp()
	if err != nil {
		return time.Time{}, err
	}
	// Convert protobuf Timestamp to time.Time
	t := time.Unix(ts.Seconds, int64(ts.Nanos)).UTC()
	return t, nil
}

// getQueryResultForQueryString executes a query and returns results
func (pc *ProvenanceContract) getQueryResultForQueryString(ctx contractapi.TransactionContextInterface, queryString string) ([]*ProvenanceQueryResult, error) {
	resultsIterator, err := ctx.GetStub().GetQueryResult(queryString)
	if err != nil {
		return nil, err
	}
	defer resultsIterator.Close()

	var results []*ProvenanceQueryResult
	for resultsIterator.HasNext() {
		queryResponse, err := resultsIterator.Next()
		if err != nil {
			return nil, err
		}

		var provenance Provenance
		err = json.Unmarshal(queryResponse.Value, &provenance)
		if err != nil {
			return nil, err
		}

		queryResult := ProvenanceQueryResult{Key: queryResponse.Key, Record: &provenance}
		results = append(results, &queryResult)
	}

	return results, nil
}

// GetProvenanceStats returns statistics about provenance records
func (pc *ProvenanceContract) GetProvenanceStats(ctx contractapi.TransactionContextInterface) (map[string]interface{}, error) {
	allProvenances, err := pc.GetAllProvenances(ctx)
	if err != nil {
		return nil, err
	}

	stats := map[string]interface{}{
		"totalProvenances": len(allProvenances),
		"statusCount":      make(map[string]int),
		"complianceStats": map[string]int{
			"organic":        0,
			"fairTrade":      0,
			"sustainability": 0,
			"regulatory":     0,
		},
		"speciesCount": make(map[string]int),
	}

	for _, provenance := range allProvenances {
		// Count by status
		statusCount := stats["statusCount"].(map[string]int)
		statusCount[provenance.Record.Status]++

		// Count compliance
		complianceStats := stats["complianceStats"].(map[string]int)
		if provenance.Record.Compliance.OrganicCertification {
			complianceStats["organic"]++
		}
		if provenance.Record.Compliance.FairTrade {
			complianceStats["fairTrade"]++
		}
		if provenance.Record.Compliance.Sustainability {
			complianceStats["sustainability"]++
		}
		if provenance.Record.Compliance.RegulatoryCompliance {
			complianceStats["regulatory"]++
		}

		// Count by species
		speciesCount := stats["speciesCount"].(map[string]int)
		speciesCount[provenance.Record.SupplyChain.Collection.Species]++
	}

	return stats, nil
}

func main() {
	provenanceContract, err := contractapi.NewChaincode(&ProvenanceContract{})
	if err != nil {
		fmt.Printf("Error creating provenance contract: %v", err)
		return
	}

	if err := provenanceContract.Start(); err != nil {
		fmt.Printf("Error starting provenance contract: %v", err)
	}
}
