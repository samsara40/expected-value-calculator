import React, { useState, useEffect } from 'react';

const ExpectedValueCalculator = () => {
  const [damages, setDamages] = useState({
    low: '',
    medium: '',
    high: '',
    lowRationale: '',
    mediumRationale: '',
    highRationale: ''
  });

  const [liability, setLiability] = useState({
    low: '',
    medium: '',
    high: '',
    lowRationale: '',
    mediumRationale: '',
    highRationale: ''
  });

  const [caseDescription, setCaseDescription] = useState('');

  const [expectedValue, setExpectedValue] = useState(null);
  const [breakdown, setBreakdown] = useState([]);

  useEffect(() => {
    calculateExpectedValue();
  }, [damages, liability]);

  const calculateExpectedValue = () => {
    // Parse damages
    const lowDmg = parseFloat(damages.low) || 0;
    const medDmg = parseFloat(damages.medium) || 0;
    const highDmg = parseFloat(damages.high) || 0;

    // Parse liability percentages
    const lowLiab = parseFloat(liability.low) || 0;
    const medLiab = parseFloat(liability.medium) || 0;
    const highLiab = parseFloat(liability.high) || 0;

    // Calculate total liability percentage
    const totalLiab = lowLiab + medLiab + highLiab;

    if (totalLiab === 0) {
      setExpectedValue(null);
      setBreakdown([]);
      return;
    }

    // Calculate expected values for each scenario
    const scenarios = [
      { damage: lowDmg, liability: lowLiab, label: 'Low Damages × Low Liability' },
      { damage: lowDmg, liability: medLiab, label: 'Low Damages × Medium Liability' },
      { damage: lowDmg, liability: highLiab, label: 'Low Damages × High Liability' },
      { damage: medDmg, liability: lowLiab, label: 'Medium Damages × Low Liability' },
      { damage: medDmg, liability: medLiab, label: 'Medium Damages × Medium Liability' },
      { damage: medDmg, liability: highLiab, label: 'Medium Damages × High Liability' },
      { damage: highDmg, liability: lowLiab, label: 'High Damages × Low Liability' },
      { damage: highDmg, liability: medLiab, label: 'High Damages × Medium Liability' },
      { damage: highDmg, liability: highLiab, label: 'High Damages × High Liability' }
    ];

    const calculatedBreakdown = scenarios
      .map(scenario => ({
        label: scenario.label,
        value: (scenario.damage * scenario.liability) / 100,
        weight: scenario.liability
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

  const totalLiabilityPercentage = () => {
    const total = (parseFloat(liability.low) || 0) +
                  (parseFloat(liability.medium) || 0) +
                  (parseFloat(liability.high) || 0);
    return total;
  };

  const liabilityWarning = totalLiabilityPercentage() > 100;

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
          src="https://dp574hk171p4v.cloudfront.net/static/assets/img/lawlm_wordmark.svg"
          alt="LawLM.ai"
          style={{
            height: '50px',
            marginBottom: '20px'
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
          Find out exactly what your case is worth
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
          <label style={{
            display: 'block',
            fontSize: '14px',
            fontWeight: '600',
            color: '#1a1a1a',
            marginBottom: '8px'
          }}>
            Case Type / Description
          </label>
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

        {/* Damages Section */}
        <div style={{ marginBottom: '24px' }}>
          <h2 style={{
            fontSize: '18px',
            fontWeight: '600',
            color: '#1a1a1a',
            marginBottom: '16px',
            paddingBottom: '8px',
            borderBottom: '2px solid #0ea5e9'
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

        {/* Liability Section */}
        <div>
          <h2 style={{
            fontSize: '18px',
            fontWeight: '600',
            color: '#1a1a1a',
            marginBottom: '16px',
            paddingBottom: '8px',
            borderBottom: '2px solid #0ea5e9'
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
              Enter the percentage likelihood for each liability scenario. Total should equal 100%.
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
                    border: liabilityWarning ? '2px solid #ef4444' : '1px solid #d1d5db',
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
                    border: liabilityWarning ? '2px solid #ef4444' : '1px solid #d1d5db',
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
                    border: liabilityWarning ? '2px solid #ef4444' : '1px solid #d1d5db',
                    borderRadius: '6px',
                    boxSizing: 'border-box'
                  }}
                />
              </div>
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

            {/* Liability Percentage Display */}
            <div style={{
              padding: '10px',
              background: liabilityWarning ? '#fee2e2' : totalLiabilityPercentage() === 100 ? '#d1fae5' : '#fff',
              borderRadius: '6px',
              border: liabilityWarning ? '1px solid #ef4444' : totalLiabilityPercentage() === 100 ? '1px solid #10b981' : '1px solid #e5e7eb'
            }}>
              <span style={{
                fontSize: '13px',
                fontWeight: '600',
                color: liabilityWarning ? '#991b1b' : totalLiabilityPercentage() === 100 ? '#065f46' : '#374151'
              }}>
                Total: {totalLiabilityPercentage()}%
              </span>
              {liabilityWarning && (
                <span style={{
                  marginLeft: '12px',
                  fontSize: '12px',
                  color: '#991b1b'
                }}>
                  Total exceeds 100%
                </span>
              )}
              {totalLiabilityPercentage() === 100 && (
                <span style={{
                  marginLeft: '12px',
                  fontSize: '12px',
                  color: '#065f46'
                }}>
                  Perfect
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Results Section */}
      {expectedValue !== null && expectedValue > 0 && totalLiabilityPercentage() === 100 && (
        <div style={{
          background: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)',
          borderRadius: '10px',
          padding: '28px',
          color: 'white',
          marginBottom: '20px',
          boxShadow: '0 8px 12px rgba(14, 165, 233, 0.25)',
          border: '1px solid rgba(255, 255, 255, 0.1)'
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
              marginBottom: '20px'
            }}>
              {formatCurrency(expectedValue)}
            </div>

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
      )}

      {/* Message when liability doesn't equal 100% */}
      {totalLiabilityPercentage() > 0 && totalLiabilityPercentage() !== 100 && (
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
          <p style={{
            fontSize: '14px',
            color: '#78350f',
            margin: '0'
          }}>
            Liability percentages must total exactly 100% to calculate expected value.
            Current total: {totalLiabilityPercentage()}%
          </p>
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
          Want AI-Powered Case Analysis with the Nuance of All the Important Facts and Law?
        </h3>
        <p style={{
          fontSize: '14px',
          color: '#6b7280',
          marginBottom: '20px',
          maxWidth: '600px',
          margin: '0 auto 20px auto'
        }}>
          Get deeper insights on liability assessment, damage valuation, and case strategy with LawLM's AI-powered litigation platform.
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

      {/* Powered By Footer */}
      <div style={{
        textAlign: 'center',
        marginTop: '24px',
        padding: '16px',
        color: '#9ca3af',
        fontSize: '13px'
      }}>
        <p>Powered by <a href="https://lawlm.ai" style={{ color: '#0ea5e9', textDecoration: 'none', fontWeight: '600' }}>LawLM.ai</a></p>
      </div>
    </div>
  );
};

export default ExpectedValueCalculator;
