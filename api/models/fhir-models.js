/**
 * FHIR-style data models for Ayurvedic Herbal Supply Chain Traceability System
 * Based on FHIR R4 specification with custom extensions for herbal medicine tracking
 */

// Base FHIR Resource
class FHIRResource {
  constructor(resourceType, id) {
    this.resourceType = resourceType;
    this.id = id;
    this.meta = {
      versionId: "1",
      lastUpdated: new Date().toISOString(),
      profile: [`https://ayurchain.org/fhir/StructureDefinition/${resourceType}`]
    };
  }
}

// Collection Event Resource (Custom FHIR Resource)
class CollectionEvent extends FHIRResource {
  constructor(id, collectorId, species, location) {
    super('CollectionEvent', id);
    this.status = 'active';
    this.collector = {
      reference: `Practitioner/${collectorId}`,
      display: collectorId
    };
    this.species = {
      coding: [{
        system: 'https://ayurchain.org/fhir/CodeSystem/HerbalSpecies',
        code: species.toLowerCase().replace(/\s+/g, '-'),
        display: species
      }]
    };
    this.location = {
      longitude: location.longitude,
      latitude: location.latitude,
      altitude: location.altitude || 0,
      address: location.address || ''
    };
    this.collectionDate = new Date().toISOString();
    this.quantity = {
      value: 0,
      unit: 'kg',
      system: 'http://unitsofmeasure.org',
      code: 'kg'
    };
    this.extension = [
      {
        url: 'https://ayurchain.org/fhir/StructureDefinition/EnvironmentalData',
        valueCodeableConcept: {
          coding: [{
            system: 'https://ayurchain.org/fhir/CodeSystem/EnvironmentalConditions',
            code: 'standard',
            display: 'Standard environmental conditions'
          }]
        }
      },
      {
        url: 'https://ayurchain.org/fhir/StructureDefinition/Certification',
        valueBoolean: false
      }
    ];
  }

  setEnvironmentalData(temperature, humidity, soilType, weather) {
    this.extension[0].valueCodeableConcept = {
      coding: [{
        system: 'https://ayurchain.org/fhir/CodeSystem/EnvironmentalConditions',
        code: 'custom',
        display: 'Custom environmental conditions'
      }]
    };
    this.extension[0].valueQuantity = {
      temperature: {
        value: temperature,
        unit: '°C',
        system: 'http://unitsofmeasure.org',
        code: 'Cel'
      },
      humidity: {
        value: humidity,
        unit: '%',
        system: 'http://unitsofmeasure.org',
        code: '%'
      },
      soilType: soilType,
      weather: weather
    };
  }

  setCertification(isOrganic, certification, expiryDate) {
    this.extension[1].valueBoolean = isOrganic;
    this.extension[1].valueString = certification;
    this.extension[1].valueDate = expiryDate;
  }
}

// Quality Test Resource (Custom FHIR Resource)
class QualityTest extends FHIRResource {
  constructor(id, labId, testType, sampleId) {
    super('QualityTest', id);
    this.status = 'final';
    this.category = {
      coding: [{
        system: 'https://ayurchain.org/fhir/CodeSystem/QualityTestCategory',
        code: testType.toLowerCase(),
        display: testType
      }]
    };
    this.lab = {
      reference: `Organization/${labId}`,
      display: labId
    };
    this.specimen = {
      reference: `Specimen/${sampleId}`,
      display: sampleId
    };
    this.effectiveDateTime = new Date().toISOString();
    this.valueQuantity = {
      value: 0,
      unit: 'mg/kg',
      system: 'http://unitsofmeasure.org',
      code: 'mg/kg'
    };
    this.interpretation = {
      coding: [{
        system: 'https://ayurchain.org/fhir/CodeSystem/TestInterpretation',
        code: 'N',
        display: 'Normal'
      }]
    };
    this.extension = [
      {
        url: 'https://ayurchain.org/fhir/StructureDefinition/PhysicalTests',
        valueCodeableConcept: {
          coding: [{
            system: 'https://ayurchain.org/fhir/CodeSystem/PhysicalTestTypes',
            code: 'moisture',
            display: 'Moisture Content'
          }]
        }
      },
      {
        url: 'https://ayurchain.org/fhir/StructureDefinition/ChemicalTests',
        valueCodeableConcept: {
          coding: [{
            system: 'https://ayurchain.org/fhir/CodeSystem/ChemicalTestTypes',
            code: 'pesticides',
            display: 'Pesticide Residues'
          }]
        }
      },
      {
        url: 'https://ayurchain.org/fhir/StructureDefinition/MicrobiologicalTests',
        valueCodeableConcept: {
          coding: [{
            system: 'https://ayurchain.org/fhir/CodeSystem/MicrobiologicalTestTypes',
            code: 'bacteria',
            display: 'Bacterial Count'
          }]
        }
      },
      {
        url: 'https://ayurchain.org/fhir/StructureDefinition/DNABarcoding',
        valueCodeableConcept: {
          coding: [{
            system: 'https://ayurchain.org/fhir/CodeSystem/DNABarcodingTypes',
            code: 'its',
            display: 'ITS Sequence'
          }]
        }
      }
    ];
  }

  setPhysicalTestResults(results) {
    this.extension[0].valueQuantity = results;
  }

  setChemicalTestResults(results) {
    this.extension[1].valueQuantity = results;
  }

  setMicrobiologicalTestResults(results) {
    this.extension[2].valueQuantity = results;
  }

  setDNABarcodingResults(results) {
    this.extension[3].valueString = results.sequence;
    this.extension[3].valueCodeableConcept = {
      coding: [{
        system: 'https://ayurchain.org/fhir/CodeSystem/SpeciesIdentification',
        code: results.speciesMatch,
        display: results.speciesMatch
      }]
    };
  }
}

// Processing Step Resource (Custom FHIR Resource)
class ProcessingStep extends FHIRResource {
  constructor(id, processorId, stepType, inputQuantity) {
    super('ProcessingStep', id);
    this.status = 'completed';
    this.category = {
      coding: [{
        system: 'https://ayurchain.org/fhir/CodeSystem/ProcessingStepCategory',
        code: stepType.toLowerCase(),
        display: stepType
      }]
    };
    this.performer = {
      reference: `Organization/${processorId}`,
      display: processorId
    };
    this.effectiveDateTime = new Date().toISOString();
    this.valueQuantity = {
      value: inputQuantity,
      unit: 'kg',
      system: 'http://unitsofmeasure.org',
      code: 'kg'
    };
    this.extension = [
      {
        url: 'https://ayurchain.org/fhir/StructureDefinition/ProcessingParameters',
        valueCodeableConcept: {
          coding: [{
            system: 'https://ayurchain.org/fhir/CodeSystem/ProcessingParameters',
            code: 'temperature',
            display: 'Processing Temperature'
          }]
        }
      },
      {
        url: 'https://ayurchain.org/fhir/StructureDefinition/Equipment',
        valueReference: {
          reference: 'Device/equipment-id',
          display: 'Processing Equipment'
        }
      },
      {
        url: 'https://ayurchain.org/fhir/StructureDefinition/QualityParameters',
        valueCodeableConcept: {
          coding: [{
            system: 'https://ayurchain.org/fhir/CodeSystem/QualityParameters',
            code: 'moisture',
            display: 'Moisture Content'
          }]
        }
      }
    ];
  }

  setProcessingParameters(temperature, humidity, duration) {
    this.extension[0].valueQuantity = {
      temperature: {
        value: temperature,
        unit: '°C',
        system: 'http://unitsofmeasure.org',
        code: 'Cel'
      },
      humidity: {
        value: humidity,
        unit: '%',
        system: 'http://unitsofmeasure.org',
        code: '%'
      },
      duration: {
        value: duration,
        unit: 'min',
        system: 'http://unitsofmeasure.org',
        code: 'min'
      }
    };
  }

  setEquipment(equipmentId, equipmentName, equipmentType) {
    this.extension[1].valueReference = {
      reference: `Device/${equipmentId}`,
      display: equipmentName
    };
    this.extension[1].valueCodeableConcept = {
      coding: [{
        system: 'https://ayurchain.org/fhir/CodeSystem/EquipmentTypes',
        code: equipmentType.toLowerCase(),
        display: equipmentType
      }]
    };
  }

  setQualityParameters(parameters) {
    this.extension[2].valueQuantity = parameters;
  }
}

// Provenance Resource (FHIR Standard Resource)
class Provenance extends FHIRResource {
  constructor(id, target, activity) {
    super('Provenance', id);
    this.target = [{
      reference: target,
      display: target
    }];
    this.recorded = new Date().toISOString();
    this.activity = {
      coding: [{
        system: 'https://ayurchain.org/fhir/CodeSystem/ProvenanceActivity',
        code: activity.toLowerCase(),
        display: activity
      }]
    };
    this.agent = [];
    this.entity = [];
  }

  addAgent(agentType, who, onBehalfOf = null) {
    const agent = {
      type: {
        coding: [{
          system: 'https://ayurchain.org/fhir/CodeSystem/ProvenanceAgentType',
          code: agentType.toLowerCase(),
          display: agentType
        }]
      },
      who: {
        reference: who,
        display: who
      }
    };
    
    if (onBehalfOf) {
      agent.onBehalfOf = {
        reference: onBehalfOf,
        display: onBehalfOf
      };
    }
    
    this.agent.push(agent);
  }

  addEntity(what, role) {
    this.entity.push({
      what: {
        reference: what,
        display: what
      },
      role: {
        coding: [{
          system: 'https://ayurchain.org/fhir/CodeSystem/ProvenanceEntityRole',
          code: role.toLowerCase(),
          display: role
        }]
      }
    });
  }
}

// Bundle Resource (FHIR Standard Resource)
class Bundle extends FHIRResource {
  constructor(id, type = 'collection') {
    super('Bundle', id);
    this.type = type;
    this.entry = [];
  }

  addEntry(resource, fullUrl = null) {
    const entry = {
      resource: resource
    };
    
    if (fullUrl) {
      entry.fullUrl = fullUrl;
    } else {
      entry.fullUrl = `${resource.resourceType}/${resource.id}`;
    }
    
    this.entry.push(entry);
  }

  getResourceByType(resourceType) {
    return this.entry
      .filter(entry => entry.resource.resourceType === resourceType)
      .map(entry => entry.resource);
  }

  getCollectionEvents() {
    return this.getResourceByType('CollectionEvent');
  }

  getQualityTests() {
    return this.getResourceByType('QualityTest');
  }

  getProcessingSteps() {
    return this.getResourceByType('ProcessingStep');
  }

  getProvenance() {
    return this.getResourceByType('Provenance');
  }
}

// Practitioner Resource (FHIR Standard Resource)
class Practitioner extends FHIRResource {
  constructor(id, name, identifier) {
    super('Practitioner', id);
    this.name = [{
      use: 'official',
      family: name.family,
      given: name.given
    }];
    this.identifier = [{
      use: 'official',
      system: 'https://ayurchain.org/fhir/CodeSystem/PractitionerIdentifier',
      value: identifier
    }];
    this.extension = [
      {
        url: 'https://ayurchain.org/fhir/StructureDefinition/CollectorType',
        valueCodeableConcept: {
          coding: [{
            system: 'https://ayurchain.org/fhir/CodeSystem/CollectorTypes',
            code: 'farmer',
            display: 'Farmer'
          }]
        }
      }
    ];
  }

  setCollectorType(type) {
    this.extension[0].valueCodeableConcept = {
      coding: [{
        system: 'https://ayurchain.org/fhir/CodeSystem/CollectorTypes',
        code: type.toLowerCase(),
        display: type
      }]
    };
  }
}

// Organization Resource (FHIR Standard Resource)
class Organization extends FHIRResource {
  constructor(id, name, type) {
    super('Organization', id);
    this.name = name;
    this.type = [{
      coding: [{
        system: 'https://ayurchain.org/fhir/CodeSystem/OrganizationType',
        code: type.toLowerCase(),
        display: type
      }]
    }];
    this.identifier = [{
      use: 'official',
      system: 'https://ayurchain.org/fhir/CodeSystem/OrganizationIdentifier',
      value: id
    }];
  }
}

// Device Resource (FHIR Standard Resource)
class Device extends FHIRResource {
  constructor(id, deviceName, deviceType) {
    super('Device', id);
    this.deviceName = [{
      name: deviceName,
      type: 'manufacturer-name'
    }];
    this.type = {
      coding: [{
        system: 'https://ayurchain.org/fhir/CodeSystem/DeviceType',
        code: deviceType.toLowerCase(),
        display: deviceType
      }]
    };
    this.extension = [
      {
        url: 'https://ayurchain.org/fhir/StructureDefinition/EquipmentCalibration',
        valueDateTime: new Date().toISOString()
      }
    ];
  }

  setCalibration(calibrationDate) {
    this.extension[0].valueDateTime = calibrationDate;
  }
}

// Specimen Resource (FHIR Standard Resource)
class Specimen extends FHIRResource {
  constructor(id, type, subject) {
    super('Specimen', id);
    this.status = 'available';
    this.type = {
      coding: [{
        system: 'https://ayurchain.org/fhir/CodeSystem/SpecimenType',
        code: type.toLowerCase(),
        display: type
      }]
    };
    this.subject = {
      reference: subject,
      display: subject
    };
    this.collection = {
      collectedDateTime: new Date().toISOString()
    };
  }
}

// Export all classes
module.exports = {
  FHIRResource,
  CollectionEvent,
  QualityTest,
  ProcessingStep,
  Provenance,
  Bundle,
  Practitioner,
  Organization,
  Device,
  Specimen
};






