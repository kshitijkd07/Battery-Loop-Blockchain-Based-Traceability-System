const { BatteryHealthReport, Battery } = require('../models');

/**
 * B-LOOP AI Health Engine
 * Provides battery health predictions, risk assessments, and second-life matching
 */
class AIHealthEngine {
  constructor() {
    this.modelVersion = '1.0.0';
    this.confidenceThreshold = 0.85;
  }

  /**
   * Analyze BMS data and predict battery health metrics (DEMO-OPTIMIZED)
   * @param {Object} bmsData - Battery Management System data
   * @param {Object} batteryInfo - Battery specifications and history
   * @returns {Object} Health prediction results
   */
  async predictHealth(bmsData, batteryInfo) {
    try {
      // Simulate AI analysis with demo-realistic results
      const analysis = this._simulateAIAnalysis(bmsData, batteryInfo);

      return {
        healthScore: analysis.healthScore,
        remainingCapacity: analysis.remainingCapacity,
        remainingUsefulLife: analysis.rul,
        fireRiskScore: analysis.fireRisk,
        secondLifeSuitability: analysis.secondLifeSuitability,
        recyclingGrade: analysis.recyclingGrade,
        recommendations: analysis.recommendations,
        confidence: analysis.confidence,
      };
    } catch (error) {
      console.error('AI Health prediction error:', error);
      throw new Error('Failed to predict battery health');
    }
  }

  /**
   * Match graded batteries to second-life use cases
   * @param {Array} gradedBatteries - List of graded batteries
   * @param {Object} marketDemand - Current market demand data
   * @returns {Array} Matching recommendations
   */
  async matchSecondLifeOpportunities(gradedBatteries, marketDemand = {}) {
    const matches = [];

    for (const battery of gradedBatteries) {
      const opportunities = await this._findSecondLifeMatches(battery, marketDemand);
      if (opportunities.length > 0) {
        matches.push({
          batteryId: battery.id,
          batteryHealth: battery.healthScore,
          opportunities,
        });
      }
    }

    return matches.sort((a, b) => b.opportunities[0].score - a.opportunities[0].score);
  }

  /**
   * Assess fire/failure risk based on battery condition
   * @param {Object} batteryData - Battery health and operational data
   * @returns {Object} Risk assessment
   */
  async assessRisk(batteryData) {
    const riskFactors = {
      temperature: this._assessTemperatureRisk(batteryData.temperatureData),
      voltage: this._assessVoltageRisk(batteryData.cellVoltages),
      capacity: this._assessCapacityRisk(batteryData.remainingCapacity),
      age: this._assessAgeRisk(batteryData.age, batteryData.cycles),
      history: this._assessHistoryRisk(batteryData.incidents),
    };

    const overallRisk = this._calculateOverallRisk(riskFactors);

    return {
      overallRisk,
      riskFactors,
      mitigationActions: this._generateMitigationActions(overallRisk, riskFactors),
      monitoringFrequency: this._determineMonitoringFrequency(overallRisk),
    };
  }

  /**
   * Generate comprehensive health report
   * @param {Object} assessmentData - Raw assessment data
   * @returns {Object} Complete health report
   */
  async generateHealthReport(assessmentData) {
    const predictions = await this.predictHealth(
      assessmentData.bmsData,
      assessmentData.batteryInfo
    );

    const riskAssessment = await this.assessRisk({
      temperatureData: assessmentData.temperatureData,
      cellVoltages: assessmentData.cellVoltages,
      remainingCapacity: predictions.remainingCapacity,
      age: assessmentData.age,
      cycles: assessmentData.cycles,
      incidents: assessmentData.incidents,
    });

    return {
      assessmentId: `BHR_${Date.now()}`,
      timestamp: new Date(),
      batteryId: assessmentData.batteryId,
      healthScore: predictions.healthScore,
      remainingCapacity: predictions.remainingCapacity,
      soh: predictions.soh,
      aiPredictions: predictions.predictions,
      riskAssessment,
      recommendations: this._generateComprehensiveRecommendations(predictions, riskAssessment),
      secondLifeSuitability: this._classifySecondLifeSuitability(predictions),
      recyclingGrade: this._classifyRecyclingGrade(predictions, assessmentData),
      confidenceLevel: predictions.confidence * 100,
    };
  }

  // Private methods for AI simulation (replace with actual ML models in production)

  _simulateAIAnalysis(bmsData, batteryInfo) {
    // Demo-optimized AI simulation with predictable results
    const voltage = bmsData?.voltage || 395;
    const temperature = bmsData?.temperature || 28;
    const cycles = batteryInfo?.cycles || 0;

    // Calculate health based on inputs (demo logic)
    const voltageHealth = voltage > 390 ? 100 : voltage > 380 ? 85 : voltage > 370 ? 70 : 50;
    const tempHealth = temperature < 30 ? 100 : temperature < 40 ? 85 : temperature < 50 ? 70 : 50;
    const cycleHealth = cycles < 200 ? 100 : cycles < 500 ? 85 : cycles < 800 ? 70 : 50;

    const overallHealth = Math.round((voltageHealth + tempHealth + cycleHealth) / 3);
    const remainingCapacity = Math.max(60, overallHealth - Math.random() * 10);

    // Demo-realistic classifications
    let secondLifeSuitability, recyclingGrade;
    if (overallHealth >= 85) {
      secondLifeSuitability = 'EXCELLENT';
      recyclingGrade = 'A';
    } else if (overallHealth >= 75) {
      secondLifeSuitability = 'GOOD';
      recyclingGrade = 'B';
    } else if (overallHealth >= 65) {
      secondLifeSuitability = 'FAIR';
      recyclingGrade = 'C';
    } else {
      secondLifeSuitability = 'POOR';
      recyclingGrade = 'D';
    }

    return {
      healthScore: overallHealth,
      remainingCapacity: Math.round(remainingCapacity),
      rul: Math.max(1, Math.round(8 - (cycles / 200))), // Years remaining
      fireRisk: overallHealth < 70 ? 'HIGH' : overallHealth < 85 ? 'MEDIUM' : 'LOW',
      secondLifeSuitability,
      recyclingGrade,
      confidence: 0.89,
      recommendations: this._generateDemoRecommendations(overallHealth, cycles),
    };
  }

  async _findSecondLifeMatches(battery, marketDemand) {
    const opportunities = [];
    const healthScore = battery.healthScore || 80;

    // Solar storage matching
    if (healthScore >= 70) {
      opportunities.push({
        application: 'SOLAR_STORAGE',
        score: healthScore * 0.9,
        capacity: battery.remainingCapacity * 0.8,
        estimatedLifespan: Math.floor(healthScore / 10) + 2,
        marketDemand: marketDemand.solar || 'MEDIUM',
      });
    }

    // Telecom backup matching
    if (healthScore >= 65) {
      opportunities.push({
        application: 'TELECOM_BACKUP',
        score: healthScore * 0.85,
        capacity: battery.remainingCapacity * 0.75,
        estimatedLifespan: Math.floor(healthScore / 12) + 1,
        marketDemand: marketDemand.telecom || 'HIGH',
      });
    }

    // EV charging buffer matching
    if (healthScore >= 75) {
      opportunities.push({
        application: 'EV_CHARGING_BUFFER',
        score: healthScore * 0.95,
        capacity: battery.remainingCapacity * 0.9,
        estimatedLifespan: Math.floor(healthScore / 8) + 3,
        marketDemand: marketDemand.evCharging || 'HIGH',
      });
    }

    // MSME energy storage matching
    if (healthScore >= 60) {
      opportunities.push({
        application: 'MSME_ENERGY_STORAGE',
        score: healthScore * 0.8,
        capacity: battery.remainingCapacity * 0.7,
        estimatedLifespan: Math.floor(healthScore / 15) + 1,
        marketDemand: marketDemand.msme || 'LOW',
      });
    }

    return opportunities;
  }

  _assessTemperatureRisk(temperatureData) {
    if (!temperatureData) return { level: 'LOW', score: 1 };

    const avgTemp = temperatureData.average || 25;
    const maxTemp = temperatureData.max || 30;

    if (maxTemp > 60) return { level: 'CRITICAL', score: 10 };
    if (maxTemp > 45) return { level: 'HIGH', score: 7 };
    if (avgTemp > 35) return { level: 'MEDIUM', score: 4 };
    return { level: 'LOW', score: 1 };
  }

  _assessVoltageRisk(cellVoltages) {
    if (!cellVoltages) return { level: 'LOW', score: 1 };

    const voltages = Object.values(cellVoltages);
    const minVoltage = Math.min(...voltages);
    const maxVoltage = Math.max(...voltages);
    const imbalance = maxVoltage - minVoltage;

    if (imbalance > 0.5) return { level: 'HIGH', score: 8 };
    if (imbalance > 0.2) return { level: 'MEDIUM', score: 4 };
    return { level: 'LOW', score: 1 };
  }

  _assessCapacityRisk(remainingCapacity) {
    if (remainingCapacity < 50) return { level: 'CRITICAL', score: 10 };
    if (remainingCapacity < 65) return { level: 'HIGH', score: 7 };
    if (remainingCapacity < 80) return { level: 'MEDIUM', score: 4 };
    return { level: 'LOW', score: 1 };
  }

  _assessAgeRisk(age, cycles) {
    const ageRisk = age > 5 ? 3 : age > 3 ? 2 : 1;
    const cycleRisk = cycles > 1000 ? 3 : cycles > 500 ? 2 : 1;
    return { level: ageRisk + cycleRisk > 4 ? 'HIGH' : ageRisk + cycleRisk > 2 ? 'MEDIUM' : 'LOW', score: ageRisk + cycleRisk };
  }

  _assessHistoryRisk(incidents) {
    const incidentCount = incidents ? incidents.length : 0;
    if (incidentCount > 3) return { level: 'CRITICAL', score: 10 };
    if (incidentCount > 1) return { level: 'HIGH', score: 6 };
    if (incidentCount > 0) return { level: 'MEDIUM', score: 3 };
    return { level: 'LOW', score: 1 };
  }

  _calculateOverallRisk(riskFactors) {
    const totalScore = Object.values(riskFactors).reduce((sum, factor) => sum + factor.score, 0);
    const avgScore = totalScore / Object.keys(riskFactors).length;

    if (avgScore >= 8) return 'CRITICAL';
    if (avgScore >= 6) return 'HIGH';
    if (avgScore >= 4) return 'MEDIUM';
    return 'LOW';
  }

  _generateMitigationActions(overallRisk, riskFactors) {
    const actions = [];

    if (overallRisk === 'CRITICAL') {
      actions.push('Immediate decommissioning required');
      actions.push('Professional inspection mandatory');
    }

    if (riskFactors.temperature.level === 'HIGH') {
      actions.push('Improve thermal management system');
    }

    if (riskFactors.voltage.level === 'HIGH') {
      actions.push('Balance cells or replace faulty cells');
    }

    if (riskFactors.capacity.level === 'HIGH') {
      actions.push('Consider refurbishment or recycling');
    }

    return actions;
  }

  _determineMonitoringFrequency(overallRisk) {
    switch (overallRisk) {
      case 'CRITICAL': return 'DAILY';
      case 'HIGH': return 'WEEKLY';
      case 'MEDIUM': return 'MONTHLY';
      default: return 'QUARTERLY';
    }
  }

  _generateDemoRecommendations(healthScore, cycles) {
    const recommendations = [];

    if (healthScore < 70) {
      recommendations.push({
        type: 'SAFETY',
        description: 'Schedule detailed safety inspection within 30 days'
      });
    }

    if (cycles > 800) {
      recommendations.push({
        type: 'MAINTENANCE',
        description: 'Consider cell balancing or module replacement'
      });
    }

    if (healthScore > 80) {
      recommendations.push({
        type: 'SECOND_LIFE',
        description: 'Excellent candidate for second-life applications'
      });
    }

    if (healthScore < 60) {
      recommendations.push({
        type: 'RECYCLING',
        description: 'Prepare for end-of-life recycling process'
      });
    }

    return recommendations;
  }

  _generateComprehensiveRecommendations(predictions, riskAssessment) {
    const recommendations = [];

    if (predictions.secondLifeSuitability !== 'POOR' && predictions.secondLifeSuitability !== 'NOT_SUITABLE') {
      recommendations.push({
        type: 'SECOND_LIFE',
        priority: 'HIGH',
        description: `Suitable for ${predictions.secondLifeSuitability.toLowerCase()} second-life applications`,
        applications: this._suggestApplications(predictions.secondLifeSuitability),
      });
    }

    if (riskAssessment.overallRisk === 'HIGH' || riskAssessment.overallRisk === 'CRITICAL') {
      recommendations.push({
        type: 'SAFETY',
        priority: 'CRITICAL',
        description: 'Immediate safety assessment required',
        actions: riskAssessment.mitigationActions,
      });
    }

    if (predictions.remainingUsefulLife < 2) {
      recommendations.push({
        type: 'RECYCLING',
        priority: 'HIGH',
        description: 'Prepare for end-of-life processing',
        grade: predictions.recyclingGrade,
      });
    }

    return recommendations;
  }

  _suggestApplications(suitability) {
    const applications = {
      'EXCELLENT': ['Solar Storage', 'EV Charging Stations', 'Grid Stabilization'],
      'GOOD': ['Telecom Backup', 'Residential Storage', 'Commercial Backup'],
      'FAIR': ['MSME Energy Storage', 'Remote Monitoring', 'Emergency Power'],
      'POOR': ['Limited Applications'],
    };

    return applications[suitability] || [];
  }

  _classifySecondLifeSuitability(predictions) {
    if (predictions.healthScore >= 85) return 'EXCELLENT';
    if (predictions.healthScore >= 75) return 'GOOD';
    if (predictions.healthScore >= 65) return 'FAIR';
    if (predictions.healthScore >= 55) return 'POOR';
    return 'NOT_SUITABLE';
  }

  _classifyRecyclingGrade(predictions, assessmentData) {
    // Based on material recoverability and remaining value
    const healthScore = predictions.healthScore;
    const hasCriticalIssues = assessmentData.incidents && assessmentData.incidents.length > 0;

    if (healthScore >= 80 || hasCriticalIssues) return 'A'; // High value materials
    if (healthScore >= 60) return 'B'; // Good recovery potential
    if (healthScore >= 40) return 'C'; // Moderate recovery potential
    return 'D'; // Low recovery potential
  }
}

module.exports = new AIHealthEngine();
