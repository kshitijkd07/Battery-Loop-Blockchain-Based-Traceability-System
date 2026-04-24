package main

import (
	"encoding/json"
	"fmt"
	"time"

	"github.com/hyperledger/fabric-contract-api-go/contractapi"
)

// QualityContract provides functions for managing quality tests
type QualityContract struct {
	contractapi.Contract
}

// QualityTest represents a laboratory quality test
type QualityTest struct {
	ID                string    `json:"id"`
	CollectionEventID string    `json:"collectionEventId"`
	ProcessingStepID  string    `json:"processingStepId"`
	LabID             string    `json:"labId"`
	TestType          string    `json:"testType"` // PHYSICAL, CHEMICAL, MICROBIOLOGICAL, DNA_BARCODING
	TestDate          time.Time `json:"testDate"`
	TestedBy          string    `json:"testedBy"`
	SampleID          string    `json:"sampleId"`
	BatchNumber       string    `json:"batchNumber"`
	LotNumber         string    `json:"lotNumber"`

	// Physical Tests
	PhysicalTests struct {
		MoistureContent  float64 `json:"moistureContent"`
		AshContent       float64 `json:"ashContent"`
		AcidInsolubleAsh float64 `json:"acidInsolubleAsh"`
		WaterSolubleAsh  float64 `json:"waterSolubleAsh"`
		ForeignMatter    float64 `json:"foreignMatter"`
		ParticleSize     string  `json:"particleSize"`
		Color            string  `json:"color"`
		Odor             string  `json:"odor"`
		Texture          string  `json:"texture"`
		BulkDensity      float64 `json:"bulkDensity"`
		TappedDensity    float64 `json:"tappedDensity"`
		Flowability      string  `json:"flowability"`
		Compressibility  float64 `json:"compressibility"`
	} `json:"physicalTests"`

	// Chemical Tests
	ChemicalTests struct {
		AlcoholSolubleExtract float64 `json:"alcoholSolubleExtract"`
		WaterSolubleExtract   float64 `json:"waterSolubleExtract"`
		TotalPhenols          float64 `json:"totalPhenols"`
		TotalFlavonoids       float64 `json:"totalFlavonoids"`
		AntioxidantActivity   float64 `json:"antioxidantActivity"`
		HeavyMetals           struct {
			Lead    float64 `json:"lead"`
			Cadmium float64 `json:"cadmium"`
			Mercury float64 `json:"mercury"`
			Arsenic float64 `json:"arsenic"`
		} `json:"heavyMetals"`
		PesticideResidues struct {
			Organochlorine   float64 `json:"organochlorine"`
			Organophosphorus float64 `json:"organophosphorus"`
			Pyrethroids      float64 `json:"pyrethroids"`
			Carbamates       float64 `json:"carbamates"`
		} `json:"pesticideResidues"`
		Aflatoxins struct {
			B1 float64 `json:"b1"`
			B2 float64 `json:"b2"`
			G1 float64 `json:"g1"`
			G2 float64 `json:"g2"`
		} `json:"aflatoxins"`
	} `json:"chemicalTests"`

	// Microbiological Tests
	MicrobiologicalTests struct {
		TotalAerobicCount      int `json:"totalAerobicCount"`
		YeastAndMold           int `json:"yeastAndMold"`
		Ecoli                  int `json:"ecoli"`
		Salmonella             int `json:"salmonella"`
		StaphylococcusAureus   int `json:"staphylococcusAureus"`
		ClostridiumPerfringens int `json:"clostridiumPerfringens"`
		BacillusCereus         int `json:"bacillusCereus"`
	} `json:"microbiologicalTests"`

	// DNA Barcoding
	DNABarcoding struct {
		ITSSequence  string  `json:"itsSequence"`
		MatKSequence string  `json:"matKSequence"`
		RbcLSequence string  `json:"rbcLSequence"`
		SpeciesMatch string  `json:"speciesMatch"`
		Confidence   float64 `json:"confidence"`
		Database     string  `json:"database"`
		BarcodeID    string  `json:"barcodeId"`
	} `json:"dnaBarcoding"`

	// Test Results
	TestResults struct {
		Passed          bool     `json:"passed"`
		OverallGrade    string   `json:"overallGrade"` // A, B, C, D, F
		Compliance      bool     `json:"compliance"`
		NonCompliances  []string `json:"nonCompliances"`
		Recommendations []string `json:"recommendations"`
		Certification   string   `json:"certification"`
	} `json:"testResults"`

	// Equipment and Methods
	Equipment struct {
		ID           string `json:"id"`
		Name         string `json:"name"`
		Model        string `json:"model"`
		SerialNumber string `json:"serialNumber"`
		Calibration  string `json:"calibration"`
		LastService  string `json:"lastService"`
	} `json:"equipment"`

	TestMethods struct {
		PhysicalMethod        string `json:"physicalMethod"`
		ChemicalMethod        string `json:"chemicalMethod"`
		MicrobiologicalMethod string `json:"microbiologicalMethod"`
		DNABarcodingMethod    string `json:"dnaBarcodingMethod"`
	} `json:"testMethods"`

	Status        string    `json:"status"`
	Notes         string    `json:"notes"`
	Images        []string  `json:"images"`
	Documents     []string  `json:"documents"`
	CreatedAt     time.Time `json:"createdAt"`
	UpdatedAt     time.Time `json:"updatedAt"`
	TransactionID string    `json:"transactionId"`
}

// QualityQueryResult represents the result of a quality query
type QualityQueryResult struct {
	Key    string       `json:"Key"`
	Record *QualityTest `json:"Record"`
}

// CreateQualityTest creates a new quality test
func (qc *QualityContract) CreateQualityTest(ctx contractapi.TransactionContextInterface, qualityTestJSON string) error {
	var qualityTest QualityTest
	err := json.Unmarshal([]byte(qualityTestJSON), &qualityTest)
	if err != nil {
		return fmt.Errorf("failed to unmarshal quality test: %v", err)
	}

	// Validate required fields
	if qualityTest.ID == "" {
		return fmt.Errorf("quality test ID is required")
	}
	if qualityTest.LabID == "" {
		return fmt.Errorf("lab ID is required")
	}
	if qualityTest.TestType == "" {
		return fmt.Errorf("test type is required")
	}
	if qualityTest.TestedBy == "" {
		return fmt.Errorf("tested by field is required")
	}

	// Check if quality test already exists
	existing, err := ctx.GetStub().GetState(qualityTest.ID)
	if err != nil {
		return fmt.Errorf("failed to read from world state: %v", err)
	}
	if existing != nil {
		return fmt.Errorf("quality test %s already exists", qualityTest.ID)
	}

	// Set timestamps using Fabric tx timestamp for determinism across endorsers
	txTime, err := qc.txTimestamp(ctx)
	if err != nil {
		return fmt.Errorf("failed to get tx timestamp: %v", err)
	}
	qualityTest.CreatedAt = txTime
	qualityTest.UpdatedAt = txTime
	qualityTest.Status = "PENDING"
	qualityTest.TransactionID = ctx.GetStub().GetTxID()

	// Validate test parameters based on test type
	if !qc.validateTestParameters(qualityTest.TestType, qualityTest) {
		return fmt.Errorf("test parameters do not meet requirements for test type %s", qualityTest.TestType)
	}

	// Store quality test
	qualityTestBytes, err := json.Marshal(qualityTest)
	if err != nil {
		return fmt.Errorf("failed to marshal quality test: %v", err)
	}

	return ctx.GetStub().PutState(qualityTest.ID, qualityTestBytes)
}

// GetQualityTest retrieves a quality test by ID
func (qc *QualityContract) GetQualityTest(ctx contractapi.TransactionContextInterface, qualityTestID string) (*QualityTest, error) {
	qualityTestBytes, err := ctx.GetStub().GetState(qualityTestID)
	if err != nil {
		return nil, fmt.Errorf("failed to read from world state: %v", err)
	}
	if qualityTestBytes == nil {
		return nil, fmt.Errorf("quality test %s does not exist", qualityTestID)
	}

	var qualityTest QualityTest
	err = json.Unmarshal(qualityTestBytes, &qualityTest)
	if err != nil {
		return nil, fmt.Errorf("failed to unmarshal quality test: %v", err)
	}

	return &qualityTest, nil
}

// GetAllQualityTests retrieves all quality tests
func (qc *QualityContract) GetAllQualityTests(ctx contractapi.TransactionContextInterface) ([]*QualityQueryResult, error) {
	startKey := ""
	endKey := ""

	resultsIterator, err := ctx.GetStub().GetStateByRange(startKey, endKey)
	if err != nil {
		return nil, err
	}
	defer resultsIterator.Close()

	var results []*QualityQueryResult
	for resultsIterator.HasNext() {
		queryResponse, err := resultsIterator.Next()
		if err != nil {
			return nil, err
		}

		var qualityTest QualityTest
		err = json.Unmarshal(queryResponse.Value, &qualityTest)
		if err != nil {
			return nil, err
		}

		queryResult := QualityQueryResult{Key: queryResponse.Key, Record: &qualityTest}
		results = append(results, &queryResult)
	}

	return results, nil
}

// GetQualityTestsByCollection retrieves quality tests for a specific collection event
func (qc *QualityContract) GetQualityTestsByCollection(ctx contractapi.TransactionContextInterface, collectionEventID string) ([]*QualityQueryResult, error) {
	queryString := fmt.Sprintf(`{"selector":{"collectionEventId":"%s"}}`, collectionEventID)
	return qc.getQueryResultForQueryString(ctx, queryString)
}

// GetQualityTestsByLab retrieves quality tests by lab ID
func (qc *QualityContract) GetQualityTestsByLab(ctx contractapi.TransactionContextInterface, labID string) ([]*QualityQueryResult, error) {
	queryString := fmt.Sprintf(`{"selector":{"labId":"%s"}}`, labID)
	return qc.getQueryResultForQueryString(ctx, queryString)
}

// GetQualityTestsByType retrieves quality tests by test type
func (qc *QualityContract) GetQualityTestsByType(ctx contractapi.TransactionContextInterface, testType string) ([]*QualityQueryResult, error) {
	queryString := fmt.Sprintf(`{"selector":{"testType":"%s"}}`, testType)
	return qc.getQueryResultForQueryString(ctx, queryString)
}

// UpdateQualityTestResults updates the test results
func (qc *QualityContract) UpdateQualityTestResults(ctx contractapi.TransactionContextInterface, qualityTestID string, testResults map[string]interface{}) error {
	qualityTest, err := qc.GetQualityTest(ctx, qualityTestID)
	if err != nil {
		return err
	}

	// Update test results
	if passed, ok := testResults["passed"].(bool); ok {
		qualityTest.TestResults.Passed = passed
	}
	if grade, ok := testResults["overallGrade"].(string); ok {
		qualityTest.TestResults.OverallGrade = grade
	}
	if compliance, ok := testResults["compliance"].(bool); ok {
		qualityTest.TestResults.Compliance = compliance
	}
	if nonCompliances, ok := testResults["nonCompliances"].([]string); ok {
		qualityTest.TestResults.NonCompliances = nonCompliances
	}
	if recommendations, ok := testResults["recommendations"].([]string); ok {
		qualityTest.TestResults.Recommendations = recommendations
	}
	if certification, ok := testResults["certification"].(string); ok {
		qualityTest.TestResults.Certification = certification
	}

	qualityTest.Status = "COMPLETED"
	txTime, err := qc.txTimestamp(ctx)
	if err != nil {
		return fmt.Errorf("failed to get tx timestamp: %v", err)
	}
	qualityTest.UpdatedAt = txTime

	qualityTestBytes, err := json.Marshal(qualityTest)
	if err != nil {
		return fmt.Errorf("failed to marshal quality test: %v", err)
	}

	return ctx.GetStub().PutState(qualityTestID, qualityTestBytes)
}

// validateTestParameters validates test parameters based on test type
func (qc *QualityContract) validateTestParameters(testType string, qualityTest QualityTest) bool {
	switch testType {
	case "PHYSICAL":
		// Validate physical test parameters
		return qualityTest.PhysicalTests.MoistureContent >= 0 && qualityTest.PhysicalTests.MoistureContent <= 100
	case "CHEMICAL":
		// Validate chemical test parameters
		return qualityTest.ChemicalTests.AlcoholSolubleExtract >= 0
	case "MICROBIOLOGICAL":
		// Validate microbiological test parameters
		return qualityTest.MicrobiologicalTests.TotalAerobicCount >= 0
	case "DNA_BARCODING":
		// Validate DNA barcoding parameters
		return qualityTest.DNABarcoding.ITSSequence != "" || qualityTest.DNABarcoding.MatKSequence != ""
	default:
		return true
	}
}

// txTimestamp returns the Fabric transaction timestamp as time.Time in UTC
func (qc *QualityContract) txTimestamp(ctx contractapi.TransactionContextInterface) (time.Time, error) {
	ts, err := ctx.GetStub().GetTxTimestamp()
	if err != nil {
		return time.Time{}, err
	}
	// Convert protobuf Timestamp to time.Time
	t := time.Unix(ts.Seconds, int64(ts.Nanos)).UTC()
	return t, nil
}

// getQueryResultForQueryString executes a query and returns results
func (qc *QualityContract) getQueryResultForQueryString(ctx contractapi.TransactionContextInterface, queryString string) ([]*QualityQueryResult, error) {
	resultsIterator, err := ctx.GetStub().GetQueryResult(queryString)
	if err != nil {
		return nil, err
	}
	defer resultsIterator.Close()

	var results []*QualityQueryResult
	for resultsIterator.HasNext() {
		queryResponse, err := resultsIterator.Next()
		if err != nil {
			return nil, err
		}

		var qualityTest QualityTest
		err = json.Unmarshal(queryResponse.Value, &qualityTest)
		if err != nil {
			return nil, err
		}

		queryResult := QualityQueryResult{Key: queryResponse.Key, Record: &qualityTest}
		results = append(results, &queryResult)
	}

	return results, nil
}

// GetQualityStats returns statistics about quality tests
func (qc *QualityContract) GetQualityStats(ctx contractapi.TransactionContextInterface) (map[string]interface{}, error) {
	allTests, err := qc.GetAllQualityTests(ctx)
	if err != nil {
		return nil, err
	}

	stats := map[string]interface{}{
		"totalTests":     len(allTests),
		"testTypeCount":  make(map[string]int),
		"labCount":       make(map[string]int),
		"statusCount":    make(map[string]int),
		"gradeCount":     make(map[string]int),
		"complianceRate": 0.0,
	}

	passedTests := 0
	for _, test := range allTests {
		// Count by test type
		testTypeCount := stats["testTypeCount"].(map[string]int)
		testTypeCount[test.Record.TestType]++

		// Count by lab
		labCount := stats["labCount"].(map[string]int)
		labCount[test.Record.LabID]++

		// Count by status
		statusCount := stats["statusCount"].(map[string]int)
		statusCount[test.Record.Status]++

		// Count by grade
		gradeCount := stats["gradeCount"].(map[string]int)
		gradeCount[test.Record.TestResults.OverallGrade]++

		// Count passed tests
		if test.Record.TestResults.Passed {
			passedTests++
		}
	}

	// Calculate compliance rate
	if len(allTests) > 0 {
		stats["complianceRate"] = float64(passedTests) / float64(len(allTests))
	}

	return stats, nil
}

func main() {
	qualityContract, err := contractapi.NewChaincode(&QualityContract{})
	if err != nil {
		fmt.Printf("Error creating quality contract: %v", err)
		return
	}

	if err := qualityContract.Start(); err != nil {
		fmt.Printf("Error starting quality contract: %v", err)
	}
}
