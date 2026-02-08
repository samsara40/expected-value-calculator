import React, { useState, useEffect } from 'react';

const ExpectedValueCalculator = () => {
  const [damages, setDamages] = useState({
    low: '',
    medium: '',
    high: '',
    lowLikelihood: '',
    mediumLikelihood: '',
    highLikelihood: '',
    lowRationale: '',
    mediumRationale: '',
    highRationale: ''
  });

  const [liability, setLiability] = useState({
    low: '',
    medium: '',
    high: '',
    lowLikelihood: '',
    mediumLikelihood: '',
    highLikelihood: '',
    lowRationale: '',
    mediumRationale: '',
    highRationale: ''
  });

  const [caseDescription, setCaseDescription] = useState('');
  const [venue, setVenue] = useState('');

  const [expectedValue, setExpectedValue] = useState(null);
  const [breakdown, setBreakdown] = useState([]);
  const [damagesBreakdown, setDamagesBreakdown] = useState([]);

  useEffect(() => {
    calculateExpectedValue();
  }, [damages, liability]);

  const calculateExpectedValue = () => {
    // Parse damages
    const lowDmg = parseFloat(damages.low) || 0;
    const medDmg = parseFloat(damages.medium) || 0;
    const highDmg = parseFloat(damages.high) || 0;

    // Parse damage likelihoods
    const lowDmgLik = parseFloat(damages.lowLikelihood) || 0;
    const medDmgLik = parseFloat(damages.mediumLikelihood) || 0;
    const highDmgLik = parseFloat(damages.highLikelihood) || 0;

    // Parse liability percentages
    const lowLiab = parseFloat(liability.low) || 0;
    const medLiab = parseFloat(liability.medium) || 0;
    const highLiab = parseFloat(liability.high) || 0;

    // Parse liability likelihoods
    const lowLiabLik = parseFloat(liability.lowLikelihood) || 0;
    const medLiabLik = parseFloat(liability.mediumLikelihood) || 0;
    const highLiabLik = parseFloat(liability.highLikelihood) || 0;

    // Calculate totals
    const totalDmgLik = lowDmgLik + medDmgLik + highDmgLik;
    const totalLiabLik = lowLiabLik + medLiabLik + highLiabLik;

    // Step 1: Expected Value of Damages breakdown
    if (totalDmgLik === 100) {
      const dmgScenarios = [
        { label: 'Low Damages × Likelihood', value: lowDmg * lowDmgLik / 100 },
        { label: 'Medium Damages × Likelihood', value: medDmg * medDmgLik / 100 },
        { label: 'High Damages × Likelihood', value: highDmg * highDmgLik / 100 }
      ].filter(item => item.value > 0);
      setDamagesBreakdown(dmgScenarios);
    } else {
      setDamagesBreakdown([]);
    }

    if (totalDmgLik !== 100 || totalLiabLik !== 100) {
      setExpectedValue(null);
      setBreakdown([]);
      return;
    }

    // Step 1: Expected Value of Damages
    // = (lowDmg × lowDmgLik%) + (medDmg × medDmgLik%) + (highDmg × highDmgLik%)
    const evDamages = (lowDmg * lowDmgLik / 100) + (medDmg * medDmgLik / 100) + (highDmg * highDmgLik / 100);

    // Step 2: Expected Case Value
    // = (EVD × lowLiab% × lowLiabLik%) + (EVD × medLiab% × medLiabLik%) + (EVD × highLiab% × highLiabLik%)
    const scenarios = [
      { liabPct: lowLiab, liabLik: lowLiabLik, label: 'Expected Damages × Low Liability' },
      { liabPct: medLiab, liabLik: medLiabLik, label: 'Expected Damages × Medium Liability' },
      { liabPct: highLiab, liabLik: highLiabLik, label: 'Expected Damages × High Liability' }
    ];

    const calculatedBreakdown = scenarios
      .map(scenario => ({
        label: scenario.label,
        value: evDamages * scenario.liabPct / 100 * scenario.liabLik / 100
      }))
      .filter(item => item.value > 0);

    const total = calculatedBreakdown.reduce((sum, item) => sum + item.value, 0);

    setBreakdown(calculatedBreakdown);
    setExpectedValue(total);
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  const formatNumberWithCommas = (value) => {
    if (!value) return '';
    // Remove non-numeric characters except decimal point
    const numericValue = value.toString().replace(/[^\d.]/g, '');
    // Format with commas
    const parts = numericValue.split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return parts.join('.');
  };

  const parseFormattedNumber = (value) => {
    // Remove commas for calculation
    return value.replace(/,/g, '');
  };

  const handleDamageChange = (field, value) => {
    // Store the raw value without commas for calculation
    const rawValue = parseFormattedNumber(value);
    setDamages(prev => ({ ...prev, [field]: rawValue }));
  };

  const handleLiabilityChange = (field, value) => {
    setLiability(prev => ({ ...prev, [field]: value }));
  };

  const totalDamageLikelihood = () => {
    const total = (parseFloat(damages.lowLikelihood) || 0) +
                  (parseFloat(damages.mediumLikelihood) || 0) +
                  (parseFloat(damages.highLikelihood) || 0);
    return total;
  };

  const damageLikelihoodWarning = totalDamageLikelihood() > 100;

  const totalLiabilityLikelihood = () => {
    const total = (parseFloat(liability.lowLikelihood) || 0) +
                  (parseFloat(liability.mediumLikelihood) || 0) +
                  (parseFloat(liability.highLikelihood) || 0);
    return total;
  };

  const liabilityLikelihoodWarning = totalLiabilityLikelihood() > 100;

  const expectedDamagesValue = () => {
    if (totalDamageLikelihood() !== 100) return null;
    const lowDmg = parseFloat(damages.low) || 0;
    const medDmg = parseFloat(damages.medium) || 0;
    const highDmg = parseFloat(damages.high) || 0;
    const lowDmgLik = parseFloat(damages.lowLikelihood) || 0;
    const medDmgLik = parseFloat(damages.mediumLikelihood) || 0;
    const highDmgLik = parseFloat(damages.highLikelihood) || 0;
    return (lowDmg * lowDmgLik / 100) + (medDmg * medDmgLik / 100) + (highDmg * highDmgLik / 100);
  };

  return (
    <div style={{
      maxWidth: '900px',
      margin: '0 auto',
      padding: '20px',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'
    }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '24px' }}>
        <img
          src="/lawlm-logo.jpg"
          alt="LawLM.ai"
          style={{
            height: '50px',
            marginBottom: '20px',
            mixBlendMode: 'multiply'
          }}
        />
        <h1 style={{
          fontSize: '24px',
          fontWeight: '600',
          color: '#374151',
          marginBottom: '8px',
          letterSpacing: '-0.01em'
        }}>
          Expected Value Calculator
        </h1>
        <p style={{
          fontSize: '15px',
          color: '#6b7280',
          margin: '0 auto',
          lineHeight: '1.5'
        }}>
          know exactly what your case is worth.
        </p>
      </div>

      {/* Main Calculator Container */}
      <div style={{
        background: 'white',
        borderRadius: '10px',
        boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
        border: '1px solid #e5e7eb',
        padding: '28px',
        marginBottom: '20px'
      }}>
        {/* Case Type Description */}
        <div style={{ marginBottom: '24px' }}>
          <h2 style={{
            fontSize: '18px',
            fontWeight: '600',
            color: '#1a1a1a',
            marginBottom: '16px',
            paddingBottom: '8px',
            borderBottom: '2px solid #6366f1'
          }}>
            Case Type / Brief Description of Liability and Damages
          </h2>
          <textarea
            placeholder="e.g., Personal injury - slip and fall at commercial property, or Contract dispute - breach of software licensing agreement"
            value={caseDescription}
            onChange={(e) => setCaseDescription(e.target.value)}
            style={{
              width: '100%',
              padding: '12px',
              fontSize: '14px',
              border: '1px solid #d1d5db',
              borderRadius: '6px',
              minHeight: '70px',
              resize: 'vertical',
              boxSizing: 'border-box',
              fontFamily: 'inherit',
              lineHeight: '1.5'
            }}
          />
        </div>

        {/* Venue */}
        <div style={{ marginBottom: '24px' }}>
          <label style={{
            display: 'block',
            fontSize: '13px',
            fontWeight: '600',
            color: '#374151',
            marginBottom: '6px'
          }}>
            Venue
          </label>
          <input
            type="text"
            placeholder="e.g., Cook County, IL"
            value={venue}
            onChange={(e) => setVenue(e.target.value)}
            style={{
              width: '100%',
              padding: '10px 12px',
              fontSize: '15px',
              border: '1px solid #d1d5db',
              borderRadius: '6px',
              boxSizing: 'border-box'
            }}
          />
        </div>

        {/* Damages Section */}
        <div style={{ marginBottom: '24px' }}>
          <h2 style={{
            fontSize: '18px',
            fontWeight: '600',
            color: '#1a1a1a',
            marginBottom: '16px',
            paddingBottom: '8px',
            borderBottom: '2px solid #6366f1'
          }}>
            Potential Damages
          </h2>

          {/* Damage Amount Row */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '16px',
            marginBottom: '12px'
          }}>
            {/* Low Damages */}
            <div>
              <label style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: '600',
                color: '#374151',
                marginBottom: '6px'
              }}>
                Low Damages
              </label>
              <input
                type="text"
                placeholder="e.g., 50,000"
                value={formatNumberWithCommas(damages.low)}
                onChange={(e) => handleDamageChange('low', e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  fontSize: '15px',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            {/* Medium Damages */}
            <div>
              <label style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: '600',
                color: '#374151',
                marginBottom: '6px'
              }}>
                Medium Damages
              </label>
              <input
                type="text"
                placeholder="e.g., 150,000"
                value={formatNumberWithCommas(damages.medium)}
                onChange={(e) => handleDamageChange('medium', e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  fontSize: '15px',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            {/* High Damages */}
            <div>
              <label style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: '600',
                color: '#374151',
                marginBottom: '6px'
              }}>
                High Damages
              </label>
              <input
                type="text"
                placeholder="e.g., 500,000"
                value={formatNumberWithCommas(damages.high)}
                onChange={(e) => handleDamageChange('high', e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  fontSize: '15px',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  boxSizing: 'border-box'
                }}
              />
            </div>
          </div>

          {/* Damage Likelihood Row */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '16px',
            marginBottom: '12px'
          }}>
            <div>
              <label style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: '600',
                color: '#374151',
                marginBottom: '6px'
              }}>
                Low Damages Likelihood (%)
              </label>
              <input
                type="number"
                placeholder="e.g., 30"
                min="0"
                max="100"
                value={damages.lowLikelihood}
                onChange={(e) => handleDamageChange('lowLikelihood', e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  fontSize: '15px',
                  border: damageLikelihoodWarning ? '2px solid #ef4444' : '1px solid #d1d5db',
                  borderRadius: '6px',
                  boxSizing: 'border-box'
                }}
              />
            </div>
            <div>
              <label style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: '600',
                color: '#374151',
                marginBottom: '6px'
              }}>
                Medium Damages Likelihood (%)
              </label>
              <input
                type="number"
                placeholder="e.g., 50"
                min="0"
                max="100"
                value={damages.mediumLikelihood}
                onChange={(e) => handleDamageChange('mediumLikelihood', e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  fontSize: '15px',
                  border: damageLikelihoodWarning ? '2px solid #ef4444' : '1px solid #d1d5db',
                  borderRadius: '6px',
                  boxSizing: 'border-box'
                }}
              />
            </div>
            <div>
              <label style={{
                display: 'block',
                fontSize: '13px',
                fontWeight: '600',
                color: '#374151',
                marginBottom: '6px'
              }}>
                High Damages Likelihood (%)
              </label>
              <input
                type="number"
                placeholder="e.g., 20"
                min="0"
                max="100"
                value={damages.highLikelihood}
                onChange={(e) => handleDamageChange('highLikelihood', e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  fontSize: '15px',
                  border: damageLikelihoodWarning ? '2px solid #ef4444' : '1px solid #d1d5db',
                  borderRadius: '6px',
                  boxSizing: 'border-box'
                }}
              />
            </div>
          </div>

          {/* Damage Likelihood Total */}
          <div style={{
            padding: '10px',
            background: damageLikelihoodWarning ? '#fee2e2' : totalDamageLikelihood() === 100 ? '#d1fae5' : '#fff',
            borderRadius: '6px',
            border: damageLikelihoodWarning ? '1px solid #ef4444' : totalDamageLikelihood() === 100 ? '1px solid #10b981' : '1px solid #e5e7eb',
            marginBottom: '12px'
          }}>
            <span style={{
              fontSize: '13px',
              fontWeight: '600',
              color: damageLikelihoodWarning ? '#991b1b' : totalDamageLikelihood() === 100 ? '#065f46' : '#374151'
            }}>
              Total: {totalDamageLikelihood()}%
            </span>
            {damageLikelihoodWarning && (
              <span style={{
                marginLeft: '12px',
                fontSize: '12px',
                color: '#991b1b'
              }}>
                Total exceeds 100%
              </span>
            )}
            {totalDamageLikelihood() === 100 && (
              <span style={{
                marginLeft: '12px',
                fontSize: '12px',
                color: '#065f46'
              }}>
                Perfect
              </span>
            )}
          </div>

          {/* Rationale Text Areas Row */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '16px'
          }}>
            <div>
              <textarea
                placeholder="Optional: Explain rationale for low damages estimate"
                value={damages.lowRationale}
                onChange={(e) => handleDamageChange('lowRationale', e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  fontSize: '13px',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  minHeight: '60px',
                  resize: 'vertical',
                  boxSizing: 'border-box',
                  fontFamily: 'inherit'
                }}
              />
            </div>
            <div>
              <textarea
                placeholder="Optional: Explain rationale for medium damages estimate"
                value={damages.mediumRationale}
                onChange={(e) => handleDamageChange('mediumRationale', e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  fontSize: '13px',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  minHeight: '60px',
                  resize: 'vertical',
                  boxSizing: 'border-box',
                  fontFamily: 'inherit'
                }}
              />
            </div>
            <div>
              <textarea
                placeholder="Optional: Explain rationale for high damages estimate"
                value={damages.highRationale}
                onChange={(e) => handleDamageChange('highRationale', e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  fontSize: '13px',
                  border: '1px solid #d1d5db',
                  borderRadius: '6px',
                  minHeight: '60px',
                  resize: 'vertical',
                  boxSizing: 'border-box',
                  fontFamily: 'inherit'
                }}
              />
            </div>
          </div>
        </div>

        {/* Expected Value of Damages */}
        <div style={{
          background: expectedDamagesValue() !== null && expectedDamagesValue() > 0
            ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
            : '#f3f4f6',
          borderRadius: '8px',
          padding: '20px',
          marginBottom: '24px',
          textAlign: 'center',
          color: expectedDamagesValue() !== null && expectedDamagesValue() > 0 ? 'white' : '#6b7280',
          border: expectedDamagesValue() !== null && expectedDamagesValue() > 0 ? 'none' : '1px solid #e5e7eb'
        }}>
          <h3 style={{
            fontSize: '14px',
            fontWeight: '500',
            marginBottom: '4px',
            opacity: '0.95'
          }}>
            Expected Value of Damages
          </h3>
          <div style={{
            fontSize: '32px',
            fontWeight: '700'
          }}>
            {expectedDamagesValue() !== null && expectedDamagesValue() > 0
              ? formatCurrency(expectedDamagesValue())
              : '—'}
          </div>
          {/* Damages Scenario Breakdown */}
          {damagesBreakdown.length > 0 && (
            <div style={{
              background: 'rgba(255, 255, 255, 0.1)',
              borderRadius: '6px',
              padding: '16px',
              marginTop: '16px',
              textAlign: 'left'
            }}>
              <h4 style={{
                fontSize: '14px',
                fontWeight: '600',
                marginBottom: '12px',
                opacity: '0.95',
                textAlign: 'center'
              }}>
                Scenario Breakdown
              </h4>
              <div style={{
                display: 'grid',
                gap: '6px'
              }}>
                {damagesBreakdown.map((item, index) => (
                  <div key={index} style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '13px',
                    padding: '6px 0',
                    borderBottom: index < damagesBreakdown.length - 1 ? '1px solid rgba(255, 255, 255, 0.1)' : 'none'
                  }}>
                    <span style={{ opacity: '0.9' }}>{item.label}</span>
                    <span style={{ fontWeight: '600' }}>{formatCurrency(item.value)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
          {(expectedDamagesValue() === null || expectedDamagesValue() === 0) && (
            <p style={{ fontSize: '12px', margin: '8px 0 0 0', opacity: 0.7 }}>
              Complete damages and damage likelihood fields above (likelihood must total 100%)
            </p>
          )}
        </div>

        {/* Liability Section */}
        <div>
          <h2 style={{
            fontSize: '18px',
            fontWeight: '600',
            color: '#1a1a1a',
            marginBottom: '16px',
            paddingBottom: '8px',
            borderBottom: '2px solid #6366f1'
          }}>
            Liability Likelihood
          </h2>

          <div style={{
            background: '#f9fafb',
            padding: '16px',
            borderRadius: '6px',
            marginBottom: '16px'
          }}>
            <p style={{
              fontSize: '13px',
              color: '#6b7280',
              margin: '0 0 12px 0'
            }}>
              Enter the percentage likelihood for each liability scenario.
            </p>

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '16px',
              marginBottom: '12px'
            }}>
              {/* Low Liability */}
              <div>
                <label style={{
                  display: 'block',
                  fontSize: '13px',
                  fontWeight: '600',
                  color: '#374151',
                  marginBottom: '6px'
                }}>
                  Low Liability (%)
                </label>
                <input
                  type="number"
                  placeholder="e.g., 20"
                  min="0"
                  max="100"
                  value={liability.low}
                  onChange={(e) => handleLiabilityChange('low', e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    fontSize: '15px',
                    border: '1px solid #d1d5db',
                    borderRadius: '6px',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              {/* Medium Liability */}
              <div>
                <label style={{
                  display: 'block',
                  fontSize: '13px',
                  fontWeight: '600',
                  color: '#374151',
                  marginBottom: '6px'
                }}>
                  Medium Liability (%)
                </label>
                <input
                  type="number"
                  placeholder="e.g., 50"
                  min="0"
                  max="100"
                  value={liability.medium}
                  onChange={(e) => handleLiabilityChange('medium', e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    fontSize: '15px',
                    border: '1px solid #d1d5db',
                    borderRadius: '6px',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              {/* High Liability */}
              <div>
                <label style={{
                  display: 'block',
                  fontSize: '13px',
                  fontWeight: '600',
                  color: '#374151',
                  marginBottom: '6px'
                }}>
                  High Liability (%)
                </label>
                <input
                  type="number"
                  placeholder="e.g., 30"
                  min="0"
                  max="100"
                  value={liability.high}
                  onChange={(e) => handleLiabilityChange('high', e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    fontSize: '15px',
                    border: '1px solid #d1d5db',
                    borderRadius: '6px',
                    boxSizing: 'border-box'
                  }}
                />
              </div>
            </div>

            {/* Liability Likelihood Row (in Liability Section) */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '16px',
              marginBottom: '12px'
            }}>
              <div>
                <label style={{
                  display: 'block',
                  fontSize: '13px',
                  fontWeight: '600',
                  color: '#374151',
                  marginBottom: '6px'
                }}>
                  Low Liability Likelihood (%)
                </label>
                <input
                  type="number"
                  placeholder="e.g., 30"
                  min="0"
                  max="100"
                  value={liability.lowLikelihood}
                  onChange={(e) => handleLiabilityChange('lowLikelihood', e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    fontSize: '15px',
                    border: liabilityLikelihoodWarning ? '2px solid #ef4444' : '1px solid #d1d5db',
                    borderRadius: '6px',
                    boxSizing: 'border-box'
                  }}
                />
              </div>
              <div>
                <label style={{
                  display: 'block',
                  fontSize: '13px',
                  fontWeight: '600',
                  color: '#374151',
                  marginBottom: '6px'
                }}>
                  Medium Liability Likelihood (%)
                </label>
                <input
                  type="number"
                  placeholder="e.g., 50"
                  min="0"
                  max="100"
                  value={liability.mediumLikelihood}
                  onChange={(e) => handleLiabilityChange('mediumLikelihood', e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    fontSize: '15px',
                    border: liabilityLikelihoodWarning ? '2px solid #ef4444' : '1px solid #d1d5db',
                    borderRadius: '6px',
                    boxSizing: 'border-box'
                  }}
                />
              </div>
              <div>
                <label style={{
                  display: 'block',
                  fontSize: '13px',
                  fontWeight: '600',
                  color: '#374151',
                  marginBottom: '6px'
                }}>
                  High Liability Likelihood (%)
                </label>
                <input
                  type="number"
                  placeholder="e.g., 20"
                  min="0"
                  max="100"
                  value={liability.highLikelihood}
                  onChange={(e) => handleLiabilityChange('highLikelihood', e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    fontSize: '15px',
                    border: liabilityLikelihoodWarning ? '2px solid #ef4444' : '1px solid #d1d5db',
                    borderRadius: '6px',
                    boxSizing: 'border-box'
                  }}
                />
              </div>
            </div>

            {/* Liability Likelihood Total (in Liability Section) */}
            <div style={{
              padding: '10px',
              background: liabilityLikelihoodWarning ? '#fee2e2' : totalLiabilityLikelihood() === 100 ? '#d1fae5' : '#fff',
              borderRadius: '6px',
              border: liabilityLikelihoodWarning ? '1px solid #ef4444' : totalLiabilityLikelihood() === 100 ? '1px solid #10b981' : '1px solid #e5e7eb',
              marginBottom: '12px'
            }}>
              <span style={{
                fontSize: '13px',
                fontWeight: '600',
                color: liabilityLikelihoodWarning ? '#991b1b' : totalLiabilityLikelihood() === 100 ? '#065f46' : '#374151'
              }}>
                Liability Likelihood Total: {totalLiabilityLikelihood()}%
              </span>
              {liabilityLikelihoodWarning && (
                <span style={{
                  marginLeft: '12px',
                  fontSize: '12px',
                  color: '#991b1b'
                }}>
                  Total exceeds 100%
                </span>
              )}
              {totalLiabilityLikelihood() === 100 && (
                <span style={{
                  marginLeft: '12px',
                  fontSize: '12px',
                  color: '#065f46'
                }}>
                  Perfect
                </span>
              )}
            </div>

            {/* Liability Rationale Text Areas Row */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '16px',
              marginBottom: '12px'
            }}>
              <div>
                <textarea
                  placeholder="Optional: Explain rationale for low liability estimate"
                  value={liability.lowRationale}
                  onChange={(e) => handleLiabilityChange('lowRationale', e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    fontSize: '13px',
                    border: '1px solid #d1d5db',
                    borderRadius: '6px',
                    minHeight: '60px',
                    resize: 'vertical',
                    boxSizing: 'border-box',
                    fontFamily: 'inherit'
                  }}
                />
              </div>
              <div>
                <textarea
                  placeholder="Optional: Explain rationale for medium liability estimate"
                  value={liability.mediumRationale}
                  onChange={(e) => handleLiabilityChange('mediumRationale', e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    fontSize: '13px',
                    border: '1px solid #d1d5db',
                    borderRadius: '6px',
                    minHeight: '60px',
                    resize: 'vertical',
                    boxSizing: 'border-box',
                    fontFamily: 'inherit'
                  }}
                />
              </div>
              <div>
                <textarea
                  placeholder="Optional: Explain rationale for high liability estimate"
                  value={liability.highRationale}
                  onChange={(e) => handleLiabilityChange('highRationale', e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 12px',
                    fontSize: '13px',
                    border: '1px solid #d1d5db',
                    borderRadius: '6px',
                    minHeight: '60px',
                    resize: 'vertical',
                    boxSizing: 'border-box',
                    fontFamily: 'inherit'
                  }}
                />
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* Expected Case Value Section */}
      <div style={{
        background: expectedValue !== null && expectedValue > 0
          ? 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)'
          : '#f3f4f6',
        borderRadius: '10px',
        padding: '28px',
        color: expectedValue !== null && expectedValue > 0 ? 'white' : '#6b7280',
        marginBottom: '20px',
        boxShadow: expectedValue !== null && expectedValue > 0 ? '0 8px 12px rgba(14, 165, 233, 0.25)' : 'none',
        border: expectedValue !== null && expectedValue > 0 ? '1px solid rgba(255, 255, 255, 0.1)' : '1px solid #e5e7eb'
      }}>
        <div style={{ textAlign: 'center' }}>
          <h2 style={{
            fontSize: '16px',
            fontWeight: '500',
            marginBottom: '6px',
            opacity: '0.95'
          }}>
            Expected Case Value
          </h2>
          <div style={{
            fontSize: '44px',
            fontWeight: '700',
            marginBottom: expectedValue !== null && expectedValue > 0 ? '20px' : '0'
          }}>
            {expectedValue !== null && expectedValue > 0
              ? formatCurrency(expectedValue)
              : '—'}
          </div>
          {(expectedValue === null || expectedValue === 0) && (
            <p style={{ fontSize: '12px', margin: '8px 0 0 0', opacity: 0.7 }}>
              Complete all fields above (the likelihood total must equal 100%)
            </p>
          )}

          {/* Breakdown */}
          {breakdown.length > 0 && (
            <div style={{
              background: 'rgba(255, 255, 255, 0.1)',
              borderRadius: '6px',
              padding: '16px',
              marginTop: '16px'
            }}>
              <h3 style={{
                fontSize: '14px',
                fontWeight: '600',
                marginBottom: '12px',
                opacity: '0.95'
              }}>
                Scenario Breakdown
              </h3>
              <div style={{
                display: 'grid',
                gap: '6px',
                textAlign: 'left'
              }}>
                {breakdown.map((item, index) => (
                  <div key={index} style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '13px',
                    padding: '6px 0',
                    borderBottom: index < breakdown.length - 1 ? '1px solid rgba(255, 255, 255, 0.1)' : 'none'
                  }}>
                    <span style={{ opacity: '0.9' }}>{item.label}</span>
                    <span style={{ fontWeight: '600' }}>{formatCurrency(item.value)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Message when liability doesn't equal 100% */}
      {((totalDamageLikelihood() > 0 && totalDamageLikelihood() !== 100) || (totalLiabilityLikelihood() > 0 && totalLiabilityLikelihood() !== 100)) && (
        <div style={{
          background: '#fef3c7',
          border: '2px solid #f59e0b',
          borderRadius: '10px',
          padding: '20px',
          marginBottom: '20px',
          textAlign: 'center'
        }}>
          <div style={{
            fontSize: '16px',
            fontWeight: '600',
            color: '#92400e',
            marginBottom: '6px'
          }}>
            Calculation Incomplete
          </div>
          {totalDamageLikelihood() > 0 && totalDamageLikelihood() !== 100 && (
            <p style={{
              fontSize: '14px',
              color: '#78350f',
              margin: '0 0 4px 0'
            }}>
              Damage likelihood percentages must total exactly 100% to calculate expected value.
              Current total: {totalDamageLikelihood()}%
            </p>
          )}
          {totalLiabilityLikelihood() > 0 && totalLiabilityLikelihood() !== 100 && (
            <p style={{
              fontSize: '14px',
              color: '#78350f',
              margin: '0'
            }}>
              Liability likelihood percentages must total exactly 100% to calculate expected value.
              Current total: {totalLiabilityLikelihood()}%
            </p>
          )}
        </div>
      )}

      {/* CTA Section */}
      <div style={{
        background: '#f9fafb',
        borderRadius: '10px',
        padding: '24px',
        textAlign: 'center',
        border: '1px solid #e5e7eb'
      }}>
        <h3 style={{
          fontSize: '20px',
          fontWeight: '600',
          color: '#1a1a1a',
          marginBottom: '10px',
          lineHeight: '1.3'
        }}>
          Try Expected Value with<br />Your Case Evidence.
        </h3>
        <p style={{
          fontSize: '14px',
          color: '#6b7280',
          marginBottom: '20px',
          maxWidth: '600px',
          margin: '0 auto 20px auto'
        }}>
          <span style={{ color: '#374151' }}>From hours of review and focus groups to</span>{' '}
          <span style={{
            fontStyle: 'italic',
            fontWeight: '600',
            color: '#6366f1',
            fontFamily: 'Georgia, "Times New Roman", serif'
          }}>insights in seconds</span>
        </p>
        <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <a
            href="https://lawlm.ai/register/"
            style={{
              display: 'inline-block',
              padding: '12px 28px',
              background: '#0ea5e9',
              color: 'white',
              textDecoration: 'none',
              borderRadius: '6px',
              fontWeight: '600',
              fontSize: '15px',
              transition: 'background 0.2s'
            }}
            onMouseOver={(e) => e.target.style.background = '#0284c7'}
            onMouseOut={(e) => e.target.style.background = '#0ea5e9'}
          >
            Try LawLM Free - $200 Credit
          </a>
          <a
            href="https://lawlm.ai/about/"
            style={{
              display: 'inline-block',
              padding: '12px 28px',
              background: 'white',
              color: '#0ea5e9',
              textDecoration: 'none',
              borderRadius: '6px',
              fontWeight: '600',
              fontSize: '15px',
              border: '2px solid #0ea5e9',
              transition: 'all 0.2s'
            }}
            onMouseOver={(e) => {
              e.target.style.background = '#f0f9ff';
            }}
            onMouseOut={(e) => {
              e.target.style.background = 'white';
            }}
          >
            Learn More
          </a>
        </div>
      </div>

      {/* See Similar Cases */}
      <div style={{
        background: 'white',
        borderRadius: '10px',
        padding: '24px',
        marginTop: '20px',
        marginBottom: '20px',
        textAlign: 'center',
        border: '1px solid #e5e7eb',
        boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)'
      }}>
        <p style={{
          fontSize: '14px',
          color: '#6b7280',
          margin: '0 0 16px 0'
        }}>
          Interested to see and comment on other cases
        </p>
        <a
          href="https://lawlm.ai"
          style={{
            display: 'inline-block',
            padding: '12px 32px',
            background: '#0ea5e9',
            color: 'white',
            textDecoration: 'none',
            borderRadius: '6px',
            fontWeight: '600',
            fontSize: '15px',
            transition: 'background 0.2s'
          }}
          onMouseOver={(e) => e.target.style.background = '#0284c7'}
          onMouseOut={(e) => e.target.style.background = '#0ea5e9'}
        >
          Coming soon.
        </a>
      </div>

      {/* Powered By Footer */}
      <div style={{
        textAlign: 'center',
        marginTop: '24px',
        padding: '16px',
        color: '#9ca3af',
        fontSize: '13px'
      }}>
        <a href="https://lawlm.ai">
          <img
            src="/lawlm-logo.jpg"
            alt="LawLM.ai"
            style={{
              height: '40px',
              marginBottom: '8px',
              mixBlendMode: 'multiply'
            }}
          />
        </a>
        <p>Powered by <a href="https://lawlm.ai" style={{ color: '#0ea5e9', textDecoration: 'none', fontWeight: '600' }}>LawLM.ai</a></p>
      </div>
    </div>
  );
};

export default ExpectedValueCalculator;
