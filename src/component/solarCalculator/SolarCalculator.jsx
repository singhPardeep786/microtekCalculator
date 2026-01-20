'use client';

import React, { useState } from 'react';
import styles from './SolarCalculator.module.scss';

const SolarCalculator = () => {
  const [devices, setDevices] = useState([
    { id: 1, name: 'LED Bulb', watts: 5, quantity: 4, hours: 8, price: 0 },
    { id: 2, name: 'Laptop', watts: 100, quantity: 1, hours: 6, price: 0 },
    { id: 3, name: 'Ceiling Fan', watts: 75, quantity: 2, hours: 8, price: 0 },
    { id: 4, name: 'Table Fan', watts: 50, quantity: 2, hours: 6, price: 0 },
    { id: 5, name: 'Room Cooler', watts: 250, quantity: 1, hours: 4, price: 0 }
  ]);

  const [showModal, setShowModal] = useState(false);
  const [selectedDevices, setSelectedDevices] = useState(new Set());
  const [showPlan, setShowPlan] = useState(false);
  const [sunlightHours, setSunlightHours] = useState(0);
  const [backupTime, setBackupTime] = useState(0);

  // Bill-based solar estimate (from monthly bill)
  const [totalBillRupees, setTotalBillRupees] = useState(0);
  const [consumerType, setConsumerType] = useState('residential');

  // Other Charges = (device price × quantity) from seller + estimated "other" from bill when Total Bill is entered
  const BILL_OTHER_PERCENT = 0.2; // ~20% of bill: fixed charges, taxes, duties, etc.
  const deviceSum = devices.reduce((sum, d) => sum + ((Number(d.price) || 0) * d.quantity), 0);
  const totalBill = Number(totalBillRupees) || 0;
  const billOtherEstimate = totalBill > 0 ? totalBill * BILL_OTHER_PERCENT : 0;
  let otherCharges = deviceSum + billOtherEstimate;
  if (totalBill > 0) otherCharges = Math.min(totalBill, otherCharges);

  const availableDevices = [
    { name: 'LED Bulb 5W', watts: 5 },
    { name: 'LED Bulb 30W', watts: 30 },
    { name: 'CFL Light 15W', watts: 15 },
    { name: 'CFL Heavy 30W', watts: 30 },
    { name: 'Tubelight 20W', watts: 20 },
    { name: 'Tubelight 40W', watts: 40 },
    { name: 'Light Bulb (Incandescent) 40W', watts: 40 },
    { name: 'Light Bulb (Incandescent) 100W', watts: 100 },
    { name: 'Light Bulb 9W', watts: 9 },
    { name: 'Laptop 100W', watts: 100 },
    { name: 'Exhaust Fan', watts: 30 },
    { name: 'Ceiling Fan 75W', watts: 75 },
    { name: 'Room Cooler 250W', watts: 250 },
    { name: 'Table Fan 50W', watts: 50 },
    { name: 'Photo Copier 2000W', watts: 2000 },
    { name: 'Office Printer/Scanner 2000W', watts: 2000 },
    { name: 'Projector 600W', watts: 600 },
    { name: 'Surveillance System 100W', watts: 100 },
    { name: 'Juicer Mixer Grinder', watts: 500 },
    { name: 'Refrigerator (upto 200L) 300W', watts: 300 },
    { name: 'Microwave Oven 1400W', watts: 1400 },
    { name: 'Washing Machine 1000W', watts: 1000 },
    { name: 'Room Heater 2200W', watts: 2200 },
    { name: 'Toaster 800W', watts: 800 },
    { name: 'Refrigerator (upto 500L) 500W', watts: 500 },
    { name: 'Vacuum Cleaner 1400W', watts: 1400 },
    { name: 'Geyser/Water Heater 2200W', watts: 2200 },
    { name: 'Television LED (upto 40") 60W', watts: 60 },
    { name: 'Television Plasma 250W', watts: 250 },
    { name: 'Music System 300W', watts: 300 },
    { name: 'Television CRT (upto 21") 100W', watts: 100 },
    { name: 'Set Top Box (DTH) 50W', watts: 50 },
    { name: 'Gaming Console 200W', watts: 200 },
    { name: 'Air Conditioner (1 Ton, 3 star) 1200W', watts: 1200 },
    { name: 'Air Conditioner (1.5 Ton, 3 star) 1700W', watts: 1700 },
    { name: 'Air Conditioner (2 Ton, 3 star) 2300W', watts: 2300 },
    { name: 'Air Conditioner (1 Ton, Inverter) 1100W', watts: 1100 },
    { name: 'Air Conditioner (1.5 Ton, Inverter) 1600W', watts: 1600 },
    { name: 'Air Conditioner (2 Ton, Inverter) 2100W', watts: 2100 },
    { name: 'Water Pump (0.5 HP) 400W', watts: 400 },
    { name: 'Water Pump (1 HP) 800W', watts: 800 },
  ];

  // Bill-based formulas: multiplier for Required Panel Capacity (Residential / Commercial)
  const CONSUMER_TYPE_MULTIPLIER = { residential: 1, commercial: 1 };

  // Useable Charge = Total Bill - Other Charges
  const useableCharge = Math.max(0, (Number(totalBillRupees) || 0) - (Number(otherCharges) || 0));

  // Required Panel Capacity = Useable charge / (30 × 3.83 × Residential or Commercial)
  const divisor = 30 * 3.83 * (CONSUMER_TYPE_MULTIPLIER[consumerType] ?? 1);
  const requiredPanelCapacity = divisor > 0 ? useableCharge / divisor : 0;

  // Area Required = Required Panel capacity × 100 (sq ft)
  const areaRequired = requiredPanelCapacity * 100;

  // Lifetime Saving = Useable Charge × 12 × 25
  const lifetimeSaving = useableCharge * 12 * 25;

  // Estimate Cost (RS) = Required Panel Capacity × 70000
  const estimateCostRs = requiredPanelCapacity * 70000;

  // 1st Year ROI % = Lifetime Saving × 100 / (25 × Estimate cost)
  const roiFirstYearPercent = estimateCostRs > 0 ? (lifetimeSaving * 100) / (25 * estimateCostRs) : 0;

  // CO2 Emissions Mitigated (Ton) = Required Panel Capacity × 4 × 0.8 × 30 × 12 × 25 / 1000
  const co2EmissionsMitigatedTon = (requiredPanelCapacity * 4 * 0.8 * 30 * 12 * 25) / 1000;

  // Trees Added (Nos) = CO2 Emissions Mitigated (Ton) × 1000 / (25 × 25)
  const treesAddedNos = (co2EmissionsMitigatedTon * 1000) / (25 * 25);

  const calculateTotal = () => {
    return devices.reduce((sum, device) => sum + (device.watts * device.quantity), 0);
  };

  const calculateDailyEnergyConsumption = () => {
    // Total daily energy in Watt-hours (Wh)
    return devices.reduce((sum, device) => {
      return sum + (device.watts * device.quantity * device.hours);
    }, 0);
  };

  const calculatePeakLoad = () => {
    // Maximum simultaneous power consumption in Watts
    return calculateTotal();
  };

  const effectiveLoad = () => calculateTotal();

  const calculateBackupEnergy = () => {
    // Backup Energy (Wh) = Effective Load × Backup Time
    return effectiveLoad() * backupTime;
  };

  const updateQuantity = (id, change) => {
    setDevices(devices.map(device => {
      if (device.id === id) {
        return { ...device, quantity: Math.max(0, device.quantity + change) };
      }
      return device;
    }));
  };

  const toggleDeviceSelection = (index) => {
    const newSelected = new Set(selectedDevices);
    if (newSelected.has(index)) {
      newSelected.delete(index);
    } else {
      newSelected.add(index);
    }
    setSelectedDevices(newSelected);
  };

  const addSelectedDevices = () => {
    const newDevices = [];
    selectedDevices.forEach(index => {
      const deviceInfo = availableDevices[index];
      newDevices.push({
        id: Date.now() + index,
        name: deviceInfo.name,
        watts: deviceInfo.watts,
        quantity: 1,
        hours: 4, // default hours
        price: 0  // seller sets price per unit
      });
    });
    setDevices(prev => [...prev, ...newDevices]);
    setShowModal(false);
    setSelectedDevices(new Set());
  };

  const updateDevicePrice = (id, value) => {
    setDevices(devices.map(d => (d.id === id ? { ...d, price: Math.max(0, Number(value) || 0) } : d)));
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedDevices(new Set());
  };

  const systemVoltage = 12; // default system voltage in volts

  const calculateVA = () => {
    // Inverter (VA) = Effective Load × 1.3 (safety factor)
    return Math.round(effectiveLoad() * 1.3);
  };

  const calculateRequiredAh = () => {
    const backupEnergyWh = calculateBackupEnergy();
    // Battery capacity (Wh) = Backup Energy ÷ Battery Efficiency
    // Assume 80% usable capacity
    const batteryCapacityWh = backupEnergyWh / 0.8;
    // Convert Wh to Ah: Ah = Wh ÷ Voltage
    return Math.round(batteryCapacityWh / systemVoltage);
  };

  const getRecommendedBatteryAh = (requiredAh) => {
    // Standard commonly-available battery sizes (Ah)
    const standardSizes = [40, 80, 100, 120, 150, 180, 200, 250, 300];
    const found = standardSizes.find((size) => size >= requiredAh);
    return found ?? Math.ceil(requiredAh / 50) * 50; // Round up to nearest 50
  };

  const calculateSolarPanelWattage = () => {
    const dailyEnergyWh = calculateDailyEnergyConsumption();
    // Panel W = Daily Energy ÷ Sun Hours
    if (sunlightHours <= 0) return 0;
    const baseWattage = dailyEnergyWh / sunlightHours;
    // With losses (~30%): multiply by 1.3
    return Math.round(baseWattage * 1.3);
  };

  const getRecommendedSolarPanelWattage = (requiredWattage) => {
    // Standard solar panel sizes (Watts)
    const standardSizes = [50, 100, 150, 200, 250, 300, 350, 400, 450, 500];
    const found = standardSizes.find((size) => size >= requiredWattage);
    if (found) return found;
    // If larger than standard sizes, suggest multiple panels
    const panelSize = 500; // Use 500W panels for larger systems
    const numPanels = Math.ceil(requiredWattage / panelSize);
    return `${numPanels} x ${panelSize}W`;
  };

  // Recommended product names (Microtek) based on results
  const INVERTER_PRODUCTS = [
    { va: 600, name: 'Microtek M-Sun 600' },
    { va: 850, name: 'Microtek M-Sun 850' },
    { va: 935, name: 'Microtek M-Sun 935' },
    { va: 1100, name: 'Microtek M-Sun 1100' },
    { va: 1235, name: 'Microtek M-Sun 1235' },
    { va: 1600, name: 'Microtek M-Sun 1.6 kVA' },
    { va: 2035, name: 'Microtek M-Sun 2035' },
    { va: 2400, name: 'Microtek M-Sun 2.4 kVA' },
    { va: 3600, name: 'Microtek M-Sun 3.6 kVA' },
    { va: 5000, name: 'Microtek M-Sun 5 kVA' },
  ];

  const getRecommendedInverterProduct = (requiredVA) => {
    const found = INVERTER_PRODUCTS.find((p) => p.va >= requiredVA);
    return found ? found.name : `Microtek M-Sun ${Math.ceil(requiredVA / 100) * 100} VA`;
  };

  const getRecommendedBatteryProduct = (ah) => {
    return `Microtek Tall Tubular 12V ${ah}Ah`;
  };

  const getRecommendedSolarPanelProduct = (wattageResult) => {
    if (typeof wattageResult === 'number') {
      return `Microtek Solar Panel ${wattageResult}W`;
    }
    // e.g. "2 x 500W"
    const match = String(wattageResult).match(/^(\d+)\s*x\s*(\d+)W$/i);
    if (match) {
      const num = match[1];
      const w = match[2];
      return `Microtek Solar Panel ${w}W (${num} Nos.)`;
    }
    return `Microtek Solar Panel ${wattageResult}`;
  };

  const handlePlanClick = () => {
    // simply toggle visibility; values are always derived from current devices
    setShowPlan(true);
  };

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.header}>
          <h1 className={styles.title}>Add your preferred devices</h1>
          <div className={styles.totalSection}>
            <div className={styles.totalLabel}>Total Load:</div>
            <div className={styles.totalValue}>{calculateTotal()}W</div>
          </div>
        </div>

        {/* Responsive Table */}
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead className={styles.tableHead}>
              <tr>
                <th>Device</th>
                <th>Usage per device</th>
                <th>Quantity</th>
                <th>Total Power</th>
              </tr>
            </thead>
            <tbody>
              {devices.map(device => (
                <tr key={device.id} className={styles.tableRow}>
                  <td>{device.name}</td>
                  <td>{device.watts}W</td>
                  <td className={styles.quantityCell}>
                    <div className={styles.quantityControls}>
                      <button
                        type="button"
                        onClick={() => updateQuantity(device.id, -1)}
                        className={styles.quantityBtn}
                      >
                        -
                      </button>
                      <span className={styles.quantityValue}>{device.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(device.id, 1)}
                        className={styles.quantityBtn}
                      >
                        +
                      </button>
                    </div>
                  </td>
                  <td className={styles.totalPowerCell}>
                    {device.watts * device.quantity}W
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {/* Card-list for mobile */}
          <div className={styles.cardList}>
            {devices.map(device => (
              <div key={device.id} className={styles.deviceCard}>
                <div className={styles.deviceCardHeader}>
                  <div className={styles.deviceCardName}>{device.name}</div>
                  <span className={styles.deviceCardPower}>{device.watts * device.quantity}W</span>
                </div>
                <div className={styles.deviceCardMeta}>
                  <div>
                    Usage: <span className={styles.deviceCardMetaValue}>{device.watts}W</span>
                  </div>
                  <div className={styles.deviceCardQuantity}>
                    <button
                      type="button"
                      onClick={() => updateQuantity(device.id, -1)}
                      className={styles.deviceCardQuantityBtn}
                    >
                      -
                    </button>
                    <span className={styles.deviceCardQuantityValue}>{device.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(device.id, 1)}
                      className={styles.deviceCardQuantityBtn}
                    >
                      +
                    </button>
                  </div>
                  <div className={styles.deviceCardPrice}>
                    <label>Price (₹):</label>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={device.price || ''}
                      onChange={(e) => updateDevicePrice(device.id, e.target.value)}
                      placeholder="0"
                      className={styles.priceInput}
                      title="Seller: price per unit"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className={styles.actions}>
          <button
            type="button"
            onClick={() => setShowModal(true)}
            className={styles.addDeviceBtn}
          >
            Add Device
          </button>

          {/* Input Cards */}
          <div className={styles.inputCards}>
            {/* Average Daily Sunlight Hours - Stepper Card */}
            <div className={styles.inputCard}>
              <h3 className={styles.inputCardTitle}>Average Daily Sunlight Hours</h3>
              <div className={styles.stepper}>
                <button
                  type="button"
                  onClick={() => setSunlightHours((v) => Math.max(0, v - 0.5))}
                  className={`${styles.stepperBtn} ${styles.stepperBtnLeft}`}
                >
                  −
                </button>
                <span className={styles.stepperValue}>{sunlightHours}</span>
                <button
                  type="button"
                  onClick={() => setSunlightHours((v) => Math.min(12, v + 0.5))}
                  className={`${styles.stepperBtn} ${styles.stepperBtnRight}`}
                >
                  +
                </button>
              </div>
            </div>

            {/* Set Your Hours of Backup - Stepper Card */}
            <div className={styles.inputCard}>
              <h3 className={styles.inputCardTitle}>Set Your Hours of Backup</h3>
              <div className={styles.stepper}>
                <button
                  type="button"
                  onClick={() => setBackupTime((v) => Math.max(0, v - 0.5))}
                  className={`${styles.stepperBtn} ${styles.stepperBtnLeft}`}
                >
                  −
                </button>
                <span className={styles.stepperValue}>{backupTime}</span>
                <button
                  type="button"
                  onClick={() => setBackupTime((v) => Math.min(24, v + 0.5))}
                  className={`${styles.stepperBtn} ${styles.stepperBtnRight}`}
                >
                  +
                </button>
              </div>
            </div>

          </div>

          {/* Bill-based Solar Estimate - after Sunlight / Backup */}
          <div className={styles.billSectionWrap}>
            <h2 className={styles.billSectionTitle}>Bill-based Solar Estimate</h2>
            <div className={styles.inputCards}>
              <div className={styles.inputCard}>
                <h3 className={styles.inputCardTitle}>Total Bill Rupees (Customer Input)</h3>
                <p className={styles.recommendationNote}>Pulled from Monthly Bill Provided by Customer</p>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={totalBillRupees || ''}
                  onChange={(e) => setTotalBillRupees(Number(e.target.value) || 0)}
                  placeholder="Enter monthly bill in ₹"
                  className={styles.billInput}
                />
              </div>
              <div className={styles.inputCard}>
                <h3 className={styles.inputCardTitle}>Other Charges</h3>
                <p className={styles.recommendationNote}>Device (price×qty) from seller + ~20% of Total Bill when entered (fixed/taxes); capped at Total Bill</p>
                <p className={styles.billReadOnlyValue}>₹ {otherCharges.toLocaleString('en-IN')}</p>
              </div>
              <div className={styles.inputCard}>
                <h3 className={styles.inputCardTitle}>Consumer Type</h3>
                <p className={styles.recommendationNote}>Residential or Commercial (taken from consumer)</p>
                <select
                  value={consumerType}
                  onChange={(e) => setConsumerType(e.target.value)}
                  className={styles.billSelect}
                >
                  <option value="residential">Residential</option>
                  <option value="commercial">Commercial</option>
                </select>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handlePlanClick}
            disabled={((Number(totalBillRupees) || 0) <= 0) || sunlightHours <= 0 || backupTime <= 0}
            className={styles.planBtn}
          >
            Lets Plan
          </button>

          {showPlan && (
            <>
              <div className={styles.recommendations}>
                <h3 className={styles.recommendationsTitle}>Estimated Results</h3>
                <div className={styles.recommendationsGrid}>
                  <div className={styles.recommendationCard}>
                    <p className={styles.recommendationLabel}>Useable Charge</p>
                    <p className={styles.recommendationValue}>₹ {useableCharge.toLocaleString('en-IN')}</p>
                    <p className={styles.recommendationNote}>Total Bill − Other Charges</p>
                  </div>
                  <div className={styles.recommendationCard}>
                    <p className={styles.recommendationLabel}>Required Panel Capacity</p>
                    <p className={styles.recommendationValue}>{requiredPanelCapacity.toFixed(2)} kW</p>
                    <p className={styles.recommendationNote}>Useable Charge ÷ (30 × 3.83 × {consumerType})</p>
                  </div>
                  <div className={styles.recommendationCard}>
                    <p className={styles.recommendationLabel}>Area Required</p>
                    <p className={styles.recommendationValue}>{areaRequired.toFixed(0)} sq ft</p>
                    <p className={styles.recommendationNote}>Required Panel Capacity × 100</p>
                  </div>
                  <div className={styles.recommendationCard}>
                    <p className={styles.recommendationLabel}>Lifetime Saving</p>
                    <p className={styles.recommendationValue}>₹ {lifetimeSaving.toLocaleString('en-IN')}</p>
                    <p className={styles.recommendationNote}>Useable Charge × 12 × 25</p>
                  </div>
                  <div className={styles.recommendationCard}>
                    <p className={styles.recommendationLabel}>Estimate Cost (₹)</p>
                    <p className={styles.recommendationValue}>₹ {Math.round(estimateCostRs).toLocaleString('en-IN')}</p>
                    <p className={styles.recommendationNote}>Required Panel Capacity × 70,000</p>
                  </div>
                  <div className={styles.recommendationCard}>
                    <p className={styles.recommendationLabel}>1st Year Return on Investment %</p>
                    <p className={styles.recommendationValue}>{roiFirstYearPercent.toFixed(1)}%</p>
                    <p className={styles.recommendationNote}>Lifetime Saving × 100 ÷ (25 × Estimate cost)</p>
                  </div>
                  <div className={styles.recommendationCard}>
                    <p className={styles.recommendationLabel}>CO2 Emissions Mitigated (Ton)</p>
                    <p className={styles.recommendationValue}>{co2EmissionsMitigatedTon.toFixed(2)} Ton</p>
                    <p className={styles.recommendationNote}>Required Panel Capacity × 4 × 0.8 × 30 × 12 × 25 ÷ 1000</p>
                  </div>
                  <div className={styles.recommendationCard}>
                    <p className={styles.recommendationLabel}>Trees Added (Nos)</p>
                    <p className={styles.recommendationValue}>{Math.round(treesAddedNos)} Nos</p>
                    <p className={styles.recommendationNote}>CO2 Emissions Mitigated × 1000 ÷ (25 × 25)</p>
                  </div>
                </div>
              </div>
              <div className={styles.recommendations}>
                <h2 className={styles.recommendationsTitle}>Solar System Recommendations</h2>
              <div className={styles.recommendationsGrid}>
                <div className={styles.recommendationCard}>
                  <p className={styles.recommendationLabel}>Total Load</p>
                  <p className={styles.recommendationValue}>{calculateTotal()}W</p>
                </div>

                <div className={styles.recommendationCard}>
                  <p className={styles.recommendationLabel}>Daily Energy Consumption</p>
                  <p className={styles.recommendationValue}>{calculateDailyEnergyConsumption()} Wh</p>
                </div>

                <div className={styles.recommendationCard}>
                  <p className={styles.recommendationLabel}>Backup Energy Required</p>
                  <p className={styles.recommendationValue}>{Math.round(calculateBackupEnergy() * 10) / 10} Wh</p>
                  <p className={styles.recommendationNote}>Total Load ({Math.round(effectiveLoad())}W) × Backup Time ({backupTime} hrs)</p>
                </div>

                <div className={styles.recommendationCard}>
                  <p className={styles.recommendationLabel}>Solar Panel Required</p>
                  <p className={styles.recommendationValue}>
                    {typeof getRecommendedSolarPanelWattage(calculateSolarPanelWattage()) === 'string'
                      ? getRecommendedSolarPanelWattage(calculateSolarPanelWattage())
                      : `${getRecommendedSolarPanelWattage(calculateSolarPanelWattage())}W`}
                    {typeof getRecommendedSolarPanelWattage(calculateSolarPanelWattage()) === 'number' && (
                      <span className={styles.recommendationCalc}>({calculateSolarPanelWattage()}W calc.)</span>
                    )}
                  </p>
                  <p className={styles.recommendationNote}>Based on {sunlightHours} hrs sunlight/day (with 30% losses)</p>
                </div>

                <div className={styles.recommendationCard}>
                  <p className={styles.recommendationLabel}>Inverter Required</p>
                  <p className={styles.recommendationValue}>Minimum {calculateVA()} VA</p>
                  <p className={styles.recommendationNote}>Total Load ({Math.round(effectiveLoad())}W) × 1.3 (safety factor)</p>
                </div>

                <div className={styles.recommendationCard}>
                  <p className={styles.recommendationLabel}>Battery Required</p>
                  <p className={styles.recommendationValue}>1 × 12V {getRecommendedBatteryAh(calculateRequiredAh())}Ah</p>
                  <p className={styles.recommendationNote}>Backup Energy ÷ 0.8 efficiency ÷ 12V ≈ {calculateRequiredAh()}Ah</p>
                </div>
              </div>

              {/* Recommended Products - separate section */}
              <div className={styles.recommendedProducts}>
                <h3 className={styles.recommendedProductsTitle}>Recommended Products</h3>
                <ul className={styles.recommendedProductsList}>
                  <li className={styles.recommendedProductItem}>
                    <span className={styles.recommendedProductLabel}>Solar Panel:</span>
                    <span className={styles.recommendedProductName}>{getRecommendedSolarPanelProduct(getRecommendedSolarPanelWattage(calculateSolarPanelWattage()))}</span>
                  </li>
                  <li className={styles.recommendedProductItem}>
                    <span className={styles.recommendedProductLabel}>Inverter:</span>
                    <span className={styles.recommendedProductName}>{getRecommendedInverterProduct(calculateVA())}</span>
                  </li>
                  <li className={styles.recommendedProductItem}>
                    <span className={styles.recommendedProductLabel}>Battery:</span>
                    <span className={styles.recommendedProductName}>{getRecommendedBatteryProduct(getRecommendedBatteryAh(calculateRequiredAh()))}</span>
                  </li>
                </ul>
              </div>
            </div>
            </>
          )}
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className={styles.modalOverlay} onClick={closeModal}>
          <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h2 className={styles.modalTitle}>Add Device</h2>
            </div>

            <div className={styles.modalBody}>
              <ul className={styles.deviceList}>
                {availableDevices.map((device, index) => (
                  <li
                    key={index}
                    onClick={() => toggleDeviceSelection(index)}
                  >
                    <input
                      type="checkbox"
                      id={`device-${index}`}
                      checked={selectedDevices.has(index)}
                      onChange={() => toggleDeviceSelection(index)}
                      className={styles.deviceCheckbox}
                    />
                    <label htmlFor={`device-${index}`} className={styles.deviceLabel}>
                      {device.name}
                    </label>
                  </li>
                ))}
              </ul>
            </div>

            <div className={styles.modalFooter}>
              <button type="button" onClick={closeModal} className={styles.modalCancelBtn}>
                Cancel
              </button>
              <button
                type="button"
                onClick={addSelectedDevices}
                disabled={selectedDevices.size === 0}
                className={styles.modalAddBtn}
              >
                Add Selected
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default SolarCalculator;
