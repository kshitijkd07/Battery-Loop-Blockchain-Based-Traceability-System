package main

import (
	"encoding/json"
	"fmt"
	"time"

	"github.com/hyperledger/fabric-contract-api-go/contractapi"
)

// ProcessingContract provides functions for managing processing steps
type ProcessingContract struct {
	contractapi.Contract
}

// ProcessingStep represents a processing step in the supply chain
type ProcessingStep struct {
	ID                string    `json:"id"`
	CollectionEventID string    `json:"collectionEventId"`
	ProcessorID       string    `json:"processorId"`
	StepType          string    `json:"stepType"` // CLEANING, DRYING, GRINDING, PACKAGING, etc.
	Description       string    `json:"description"`
	InputQuantity     float64   `json:"inputQuantity"`
	OutputQuantity    float64   `json:"outputQuantity"`
	Unit              string    `json:"unit"`
	ProcessingDate    time.Time `json:"processingDate"`
	ProcessingTime    int       `json:"processingTime"` // in minutes
	Temperature       float64   `json:"temperature"`
	Humidity          float64   `json:"humidity"`
	Equipment         struct {
		ID          string `json:"id"`
		Name        string `json:"name"`
		Type        string `json:"type"`
		Calibration string `json:"calibration"`
	} `json:"equipment"`
	QualityParameters struct {
		MoistureContent       float64 `json:"moistureContent"`
		ParticleSize          string  `json:"particleSize"`
		Color                 string  `json:"color"`
		Odor                  string  `json:"odor"`
		Texture               string  `json:"texture"`
		ForeignMatter         float64 `json:"foreignMatter"`
		AshContent            float64 `json:"ashContent"`
		AcidInsolubleAsh      float64 `json:"acidInsolubleAsh"`
		WaterSolubleAsh       float64 `json:"waterSolubleAsh"`
		AlcoholSolubleExtract float64 `json:"alcoholSolubleExtract"`
		WaterSolubleExtract   float64 `json:"waterSolubleExtract"`
	} `json:"qualityParameters"`
	StorageConditions struct {
		Temperature float64 `json:"temperature"`
		Humidity    float64 `json:"humidity"`
		Light       string  `json:"light"`
		Container   string  `json:"container"`
		Location    string  `json:"location"`
	} `json:"storageConditions"`
	BatchNumber   string    `json:"batchNumber"`
	LotNumber     string    `json:"lotNumber"`
	Status        string    `json:"status"`
	Notes         string    `json:"notes"`
	Images        []string  `json:"images"`
	CreatedAt     time.Time `json:"createdAt"`
	UpdatedAt     time.Time `json:"updatedAt"`
	TransactionID string    `json:"transactionId"`
}

// ProcessingQueryResult represents the result of a processing query
type ProcessingQueryResult struct {
	Key    string          `json:"Key"`
	Record *ProcessingStep `json:"Record"`
}

// CreateProcessingStep creates a new processing step
func (pc *ProcessingContract) CreateProcessingStep(ctx contractapi.TransactionContextInterface, processingStepJSON string) error {
	var processingStep ProcessingStep
	err := json.Unmarshal([]byte(processingStepJSON), &processingStep)
	if err != nil {
		return fmt.Errorf("failed to unmarshal processing step: %v", err)
	}

	// Validate required fields
	if processingStep.ID == "" {
		return fmt.Errorf("processing step ID is required")
	}
	if processingStep.CollectionEventID == "" {
		return fmt.Errorf("collection event ID is required")
	}
	if processingStep.ProcessorID == "" {
		return fmt.Errorf("processor ID is required")
	}
	if processingStep.StepType == "" {
		return fmt.Errorf("step type is required")
	}

	// Check if processing step already exists
	existing, err := ctx.GetStub().GetState(processingStep.ID)
	if err != nil {
		return fmt.Errorf("failed to read from world state: %v", err)
	}
	if existing != nil {
		return fmt.Errorf("processing step %s already exists", processingStep.ID)
	}

	// Set timestamps using Fabric tx timestamp for determinism across endorsers
	txTime, err := pc.txTimestamp(ctx)
	if err != nil {
		return fmt.Errorf("failed to get tx timestamp: %v", err)
	}
	processingStep.CreatedAt = txTime
	processingStep.UpdatedAt = txTime
	processingStep.Status = "IN_PROGRESS"
	processingStep.TransactionID = ctx.GetStub().GetTxID()

	// Validate quality parameters based on step type
	if !pc.validateQualityParameters(processingStep.StepType, processingStep.QualityParameters) {
		return fmt.Errorf("quality parameters do not meet requirements for step type %s", processingStep.StepType)
	}

	// Store processing step
	processingStepBytes, err := json.Marshal(processingStep)
	if err != nil {
		return fmt.Errorf("failed to marshal processing step: %v", err)
	}

	return ctx.GetStub().PutState(processingStep.ID, processingStepBytes)
}

// GetProcessingStep retrieves a processing step by ID
func (pc *ProcessingContract) GetProcessingStep(ctx contractapi.TransactionContextInterface, processingStepID string) (*ProcessingStep, error) {
	processingStepBytes, err := ctx.GetStub().GetState(processingStepID)
	if err != nil {
		return nil, fmt.Errorf("failed to read from world state: %v", err)
	}
	if processingStepBytes == nil {
		return nil, fmt.Errorf("processing step %s does not exist", processingStepID)
	}

	var processingStep ProcessingStep
	err = json.Unmarshal(processingStepBytes, &processingStep)
	if err != nil {
		return nil, fmt.Errorf("failed to unmarshal processing step: %v", err)
	}

	return &processingStep, nil
}

// GetAllProcessingSteps retrieves all processing steps
func (pc *ProcessingContract) GetAllProcessingSteps(ctx contractapi.TransactionContextInterface) ([]*ProcessingQueryResult, error) {
	startKey := ""
	endKey := ""

	resultsIterator, err := ctx.GetStub().GetStateByRange(startKey, endKey)
	if err != nil {
		return nil, err
	}
	defer resultsIterator.Close()

	var results []*ProcessingQueryResult
	for resultsIterator.HasNext() {
		queryResponse, err := resultsIterator.Next()
		if err != nil {
			return nil, err
		}

		var processingStep ProcessingStep
		err = json.Unmarshal(queryResponse.Value, &processingStep)
		if err != nil {
			return nil, err
		}

		queryResult := ProcessingQueryResult{Key: queryResponse.Key, Record: &processingStep}
		results = append(results, &queryResult)
	}

	return results, nil
}

// GetProcessingStepsByCollection retrieves processing steps for a specific collection event
func (pc *ProcessingContract) GetProcessingStepsByCollection(ctx contractapi.TransactionContextInterface, collectionEventID string) ([]*ProcessingQueryResult, error) {
	queryString := fmt.Sprintf(`{"selector":{"collectionEventId":"%s"}}`, collectionEventID)
	return pc.getQueryResultForQueryString(ctx, queryString)
}

// GetProcessingStepsByProcessor retrieves processing steps by processor ID
func (pc *ProcessingContract) GetProcessingStepsByProcessor(ctx contractapi.TransactionContextInterface, processorID string) ([]*ProcessingQueryResult, error) {
	queryString := fmt.Sprintf(`{"selector":{"processorId":"%s"}}`, processorID)
	return pc.getQueryResultForQueryString(ctx, queryString)
}

// GetProcessingStepsByType retrieves processing steps by step type
func (pc *ProcessingContract) GetProcessingStepsByType(ctx contractapi.TransactionContextInterface, stepType string) ([]*ProcessingQueryResult, error) {
	queryString := fmt.Sprintf(`{"selector":{"stepType":"%s"}}`, stepType)
	return pc.getQueryResultForQueryString(ctx, queryString)
}

// UpdateProcessingStepStatus updates the status of a processing step
func (pc *ProcessingContract) UpdateProcessingStepStatus(ctx contractapi.TransactionContextInterface, processingStepID, status string) error {
	processingStep, err := pc.GetProcessingStep(ctx, processingStepID)
	if err != nil {
		return err
	}

	processingStep.Status = status
	txTime, err := pc.txTimestamp(ctx)
	if err != nil {
		return fmt.Errorf("failed to get tx timestamp: %v", err)
	}
	processingStep.UpdatedAt = txTime

	processingStepBytes, err := json.Marshal(processingStep)
	if err != nil {
		return fmt.Errorf("failed to marshal processing step: %v", err)
	}

	return ctx.GetStub().PutState(processingStepID, processingStepBytes)
}

// CompleteProcessingStep marks a processing step as completed
func (pc *ProcessingContract) CompleteProcessingStep(ctx contractapi.TransactionContextInterface, processingStepID string, finalQualityParameters map[string]interface{}) error {
	processingStep, err := pc.GetProcessingStep(ctx, processingStepID)
	if err != nil {
		return err
	}

	// Update quality parameters with final values
	if moisture, ok := finalQualityParameters["moistureContent"].(float64); ok {
		processingStep.QualityParameters.MoistureContent = moisture
	}
	if particleSize, ok := finalQualityParameters["particleSize"].(string); ok {
		processingStep.QualityParameters.ParticleSize = particleSize
	}
	if color, ok := finalQualityParameters["color"].(string); ok {
		processingStep.QualityParameters.Color = color
	}
	if odor, ok := finalQualityParameters["odor"].(string); ok {
		processingStep.QualityParameters.Odor = odor
	}
	if texture, ok := finalQualityParameters["texture"].(string); ok {
		processingStep.QualityParameters.Texture = texture
	}

	processingStep.Status = "COMPLETED"
	txTime, err := pc.txTimestamp(ctx)
	if err != nil {
		return fmt.Errorf("failed to get tx timestamp: %v", err)
	}
	processingStep.UpdatedAt = txTime

	processingStepBytes, err := json.Marshal(processingStep)
	if err != nil {
		return fmt.Errorf("failed to marshal processing step: %v", err)
	}

	return ctx.GetStub().PutState(processingStepID, processingStepBytes)
}

// validateQualityParameters validates quality parameters based on step type
func (pc *ProcessingContract) validateQualityParameters(stepType string, qualityParams struct {
	MoistureContent       float64 `json:"moistureContent"`
	ParticleSize          string  `json:"particleSize"`
	Color                 string  `json:"color"`
	Odor                  string  `json:"odor"`
	Texture               string  `json:"texture"`
	ForeignMatter         float64 `json:"foreignMatter"`
	AshContent            float64 `json:"ashContent"`
	AcidInsolubleAsh      float64 `json:"acidInsolubleAsh"`
	WaterSolubleAsh       float64 `json:"waterSolubleAsh"`
	AlcoholSolubleExtract float64 `json:"alcoholSolubleExtract"`
	WaterSolubleExtract   float64 `json:"waterSolubleExtract"`
}) bool {
	// Example validation rules based on step type
	switch stepType {
	case "DRYING":
		// Moisture content should be within acceptable range after drying
		return qualityParams.MoistureContent >= 5.0 && qualityParams.MoistureContent <= 12.0
	case "GRINDING":
		// Particle size should be specified
		return qualityParams.ParticleSize != ""
	case "CLEANING":
		// Foreign matter should be minimal
		return qualityParams.ForeignMatter <= 2.0
	default:
		return true
	}
}

// txTimestamp returns the Fabric transaction timestamp as time.Time in UTC
func (pc *ProcessingContract) txTimestamp(ctx contractapi.TransactionContextInterface) (time.Time, error) {
	ts, err := ctx.GetStub().GetTxTimestamp()
	if err != nil {
		return time.Time{}, err
	}
	// Convert protobuf Timestamp to time.Time
	t := time.Unix(ts.Seconds, int64(ts.Nanos)).UTC()
	return t, nil
}

// getQueryResultForQueryString executes a query and returns results
func (pc *ProcessingContract) getQueryResultForQueryString(ctx contractapi.TransactionContextInterface, queryString string) ([]*ProcessingQueryResult, error) {
	resultsIterator, err := ctx.GetStub().GetQueryResult(queryString)
	if err != nil {
		return nil, err
	}
	defer resultsIterator.Close()

	var results []*ProcessingQueryResult
	for resultsIterator.HasNext() {
		queryResponse, err := resultsIterator.Next()
		if err != nil {
			return nil, err
		}

		var processingStep ProcessingStep
		err = json.Unmarshal(queryResponse.Value, &processingStep)
		if err != nil {
			return nil, err
		}

		queryResult := ProcessingQueryResult{Key: queryResponse.Key, Record: &processingStep}
		results = append(results, &queryResult)
	}

	return results, nil
}

// GetProcessingStats returns statistics about processing steps
func (pc *ProcessingContract) GetProcessingStats(ctx contractapi.TransactionContextInterface) (map[string]interface{}, error) {
	allSteps, err := pc.GetAllProcessingSteps(ctx)
	if err != nil {
		return nil, err
	}

	stats := map[string]interface{}{
		"totalSteps":     len(allSteps),
		"stepTypeCount":  make(map[string]int),
		"processorCount": make(map[string]int),
		"statusCount":    make(map[string]int),
	}

	for _, step := range allSteps {
		// Count by step type
		stepTypeCount := stats["stepTypeCount"].(map[string]int)
		stepTypeCount[step.Record.StepType]++

		// Count by processor
		processorCount := stats["processorCount"].(map[string]int)
		processorCount[step.Record.ProcessorID]++

		// Count by status
		statusCount := stats["statusCount"].(map[string]int)
		statusCount[step.Record.Status]++
	}

	return stats, nil
}

func main() {
	processingContract, err := contractapi.NewChaincode(&ProcessingContract{})
	if err != nil {
		fmt.Printf("Error creating processing contract: %v", err)
		return
	}

	if err := processingContract.Start(); err != nil {
		fmt.Printf("Error starting processing contract: %v", err)
	}
}
