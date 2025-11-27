// Global variables
        let currentApiKey = 'c121e35625d744839f22b4ba875c47ef'; // API Key مثبت مسبقًا
        const availablePairs = [
            'EUR/USD', 'USD/JPY', 'GBP/USD', 'USD/CHF', 'USD/CAD', 'AUD/USD', 'NZD/USD', 
    'EUR/GBP', 'EUR/JPY', 'EUR/CHF', 'EUR/AUD', 'EUR/CAD', 'EUR/NZD', 'GBP/JPY', 
    'GBP/CHF', 'GBP/AUD', 'GBP/CAD', 'GBP/NZD', 'JPY/CHF', 'AUD/JPY', 'CAD/JPY', 
    'NZD/JPY', 'CHF/JPY', 'AUD/CAD', 'AUD/CHF', 'AUD/NZD', 'CAD/CHF', 'NZD/CHF', 
    'NZD/CAD'
        ];

        // Strategy configurations
        const strategies = {
            '1min': {
                ema: [9, 21],
                rsi: { period: 6, ob: 75, os: 25 },
                stoch: { k: 9, d: 3, smooth: 1 }
            },
            '5min': {
                ema: [20, 50],
                rsi: { period: 9, ob: 70, os: 30 },
                stoch: { k: 9, d: 3, smooth: 3 }
            },
            '15min': {
                ema: [20, 50],
                rsi: { period: 12, ob: 70, os: 30 },
                stoch: { k: 12, d: 4, smooth: 3 }
            },
            '30min': {
                ema: [20, 50],
                rsi: { period: 14, ob: 70, os: 30 },
                stoch: { k: 14, d: 5, smooth: 3 }
            },
            '45min': {
                ema: [20, 50],
                rsi: { period: 14, ob: 70, os: 30 },
                stoch: { k: 14, d: 6, smooth: 3 }
            },
            '1h': {
                ema: [20, 50],
                rsi: { period: 14, ob: 70, os: 30 },
                stoch: { k: 14, d: 6, smooth: 3 }
            }
        };

        // Initialize the page
        function initPage() {
            populatePairSelect();
            // Since API key is pre-set, we can update status immediately
            updateStatus('جاهز للتحليل. اختر زوج عملة وإطار زمني.');
        }

        // Populate pair selection dropdown
        function populatePairSelect() {
            const select = document.getElementById('pairSelect');
            select.innerHTML = '';
            availablePairs.forEach(pair => {
                const option = document.createElement('option');
                // الآن نستخدم الرمز الأصلي مع الشرطة المائلة كقيمة
                option.value = pair; // هذا هو التغيير: نستخدم 'pair' مباشرة
                option.textContent = pair;
                select.appendChild(option);
            });
        }

        // Set API key (still available to override the default)
        function setApiKey() {
            const input = document.getElementById('apiKeyInput');
            const newKey = input.value.trim();
            if (newKey) {
                currentApiKey = newKey;
                updateStatus('تم تحديث مفتاح API بنجاح. الآن يمكنك تحليل الأزواج.');
                input.value = '';
            } else {
                updateStatus('الرجاء إدخال مفتاح API صحيح');
            }
        }

        // Update status message
        function updateStatus(message) {
            document.getElementById('status').textContent = message;
        }

        // Main prediction function
        async function getPrediction() {
            if (!currentApiKey) {
                updateStatus('الرجاء إدخال مفتاح API أولاً');
                return;
            }

            const pair = document.getElementById('pairSelect').value;
            const timeframe = document.getElementById('timeframeSelect').value;
            
            if (!pair || !timeframe) {
                updateStatus('الرجاء اختيار زوج عملة وإطار زمني');
                return;
            }

            updateStatus('جاري جلب البيانات وتحليلها...');
            
            try {
                // Fetch market data from Twelve Data API
                const data = await fetchMarketDataFromAPI(pair, timeframe);
                if (!data) {
                    throw new Error('فشل في جلب بيانات السوق من API');
                }

                // Analyze the fetched data
                const analysis = analyzeMarketData(data, timeframe);
                
                // Generate prediction
                const prediction = generatePrediction(analysis, timeframe);
                
                // Display results
                displayPrediction(prediction, analysis);
                
                updateStatus('تم التحليل بنجاح');
            } catch (error) {
                console.error('Error in prediction:', error);
                updateStatus(`خطأ: ${error.message}`);
            }
        }

        // Fetch market data from Twelve Data API
        async function fetchMarketDataFromAPI(pair, timeframe) {
            // 'pair' الآن يجب أن يكون بالتنسيق الصحيح مثل 'EUR/USD'
            const symbol = pair;

            const url = `https://api.twelvedata.com/time_series?symbol=${symbol}&interval=${timeframe}&apikey=${currentApiKey}&outputsize=50`;
            
            try {
                const response = await fetch(url);
                const responseData = await response.json();

                if (responseData.status === 'error') {
                    throw new Error(responseData.message || 'خطأ في API');
                }

                if (!responseData.values || responseData.values.length === 0) {
                    throw new Error('لا توجد بيانات متاحة للزوج المحدد');
                }

                // Parse the data from API response
                const values = responseData.values;
                const close = values.map(d => parseFloat(d.close));
                const high = values.map(d => parseFloat(d.high));
                const low = values.map(d => parseFloat(d.low));
                const open = values.map(d => parseFloat(d.open));

                return {
                    pair: responseData.meta.symbol,
                    timeframe: responseData.meta.interval,
                    close: close,
                    high: high,
                    low: low,
                    open: open
                };
            } catch (error) {
                console.error('API Fetch Error:', error);
                throw error; // Re-throw to be caught by getPrediction
            }
        }


        // Analyze market data using professional trading strategies
        function analyzeMarketData(data, timeframe) {
            const strategy = strategies[timeframe];
            if (!strategy) {
                throw new Error(`استراتيجية غير معروفة للإطار الزمني: ${timeframe}`);
            }

            // Calculate indicators (simplified calculations for demo)
            const emaFast = calculateEMA(data.close, strategy.ema[0]);
            const emaSlow = calculateEMA(data.close, strategy.ema[1]);
            const rsi = calculateRSI(data.close, strategy.rsi.period);
            const stoch = calculateStochastic(data.high, data.low, data.close, strategy.stoch.k, strategy.stoch.d, strategy.stoch.smooth);
            
            // Candlestick pattern analysis (simplified)
            const candlestickAnalysis = analyzeCandlesticks(data);
            
            // Trend analysis
            const trend = analyzeTrend(emaFast, emaSlow);
            
            // Support and resistance (simplified)
            const supportResistance = identifySupportResistance(data);

            return {
                ema: { fast: emaFast[emaFast.length - 1], slow: emaSlow[emaSlow.length - 1] },
                rsi: rsi[rsi.length - 1],
                stochastic: stoch[stoch.length - 1],
                strategy: strategy,
                candlestick: candlestickAnalysis,
                trend: trend,
                supportResistance: supportResistance,
                currentPrice: data.close[data.close.length - 1]
            };
        }

        // Calculate EMA
        function calculateEMA(prices, period) {
            const ema = [];
            const multiplier = 2 / (period + 1);
            
            // First EMA value is SMA
            let sum = 0;
            for (let i = 0; i < period; i++) {
                sum += prices[i];
            }
            let emaValue = sum / period;
            ema.push(emaValue);
            
            // Calculate subsequent EMA values
            for (let i = period; i < prices.length; i++) {
                emaValue = (prices[i] - emaValue) * multiplier + emaValue;
                ema.push(emaValue);
            }
            
            return ema;
        }

        // Calculate RSI
        function calculateRSI(prices, period) {
            const rsis = [];
            if (prices.length < period + 1) {
                // If not enough data, return array of neutral values or handle gracefully
                return Array(prices.length - period).fill(50); // Default to 50 if insufficient data
            }
            for (let i = period; i < prices.length; i++) {
                let gains = 0;
                let losses = 0;
                
                for (let j = 1; j <= period; j++) {
                    const change = prices[i - j + 1] - prices[i - j];
                    if (change > 0) gains += change;
                    else losses -= change;
                }
                
                const avgGain = gains / period;
                const avgLoss = losses / period;
                if (avgLoss === 0) {
                    rsis.push(100); // Avoid division by zero, max bullish
                } else {
                    const rs = avgGain / avgLoss;
                    const rsi = 100 - (100 / (1 + rs));
                    rsis.push(rsi);
                }
            }
            return rsis;
        }

        // Calculate Stochastic
        function calculateStochastic(high, low, close, kPeriod, dPeriod, smooth) {
            const kValues = [];
            const dValues = [];
            
            if (close.length < kPeriod) {
                 // If not enough data, return empty array or handle gracefully
                return Array(close.length - kPeriod + 1).fill({k: 50, d: 50}); // Default values
            }

            for (let i = kPeriod - 1; i < close.length; i++) {
                let highestHigh = Math.max(...high.slice(i - kPeriod + 1, i + 1));
                let lowestLow = Math.min(...low.slice(i - kPeriod + 1, i + 1));
                
                if (highestHigh === lowestLow) {
                    kValues.push(50); // Avoid division by zero
                } else {
                    const k = ((close[i] - lowestLow) / (highestHigh - lowestLow)) * 100;
                    kValues.push(k);
                }
            }
            
            // Calculate D (moving average of K)
            if (kValues.length < dPeriod) {
                // If not enough K values, return defaults
                return Array(kValues.length).fill({k: 50, d: 50});
            }
            for (let i = dPeriod - 1; i < kValues.length; i++) {
                const d = kValues.slice(i - dPeriod + 1, i + 1).reduce((a, b) => a + b, 0) / dPeriod;
                dValues.push({k: kValues[i], d: d}); // Use current K and average D
            }
            
            return dValues;
        }

        // Analyze candlesticks
        function analyzeCandlesticks(data) {
            if (data.close.length === 0) return { pattern: 'neutral', bodyRatio: 0, upperShadowRatio: 0, lowerShadowRatio: 0 };
            
            const lastCandle = {
                open: data.open[data.open.length - 1],
                high: data.high[data.high.length - 1],
                low: data.low[data.low.length - 1],
                close: data.close[data.close.length - 1]
            };
            
            const body = Math.abs(lastCandle.close - lastCandle.open);
            const upperShadow = lastCandle.high - Math.max(lastCandle.open, lastCandle.close);
            const lowerShadow = Math.min(lastCandle.open, lastCandle.close) - lastCandle.low;
            const totalRange = lastCandle.high - lastCandle.low;
            
            if (totalRange === 0) {
                // If the candle has no range, it's a line
                return { pattern: 'line', bodyRatio: 0, upperShadowRatio: 0, lowerShadowRatio: 0 };
            }

            const bodyRatio = body / totalRange;
            const upperShadowRatio = upperShadow / totalRange;
            const lowerShadowRatio = lowerShadow / totalRange;
            
            let pattern = 'neutral';
            if (lastCandle.close > lastCandle.open && bodyRatio > 0.7) pattern = 'bullish';
            else if (lastCandle.close < lastCandle.open && bodyRatio > 0.7) pattern = 'bearish';
            else if (bodyRatio < 0.1) pattern = 'doji';
            
            return {
                pattern: pattern,
                bodyRatio: bodyRatio,
                upperShadowRatio: upperShadowRatio,
                lowerShadowRatio: lowerShadowRatio
            };
        }

        // Analyze trend based on EMAs
        function analyzeTrend(emaFast, emaSlow) {
            if (emaFast.length === 0 || emaSlow.length === 0) return 'unknown';
            if (emaFast[emaFast.length - 1] > emaSlow[emaSlow.length - 1]) return 'uptrend';
            else if (emaFast[emaFast.length - 1] < emaSlow[emaSlow.length - 1]) return 'downtrend';
            else return 'sideways';
        }

        // Identify basic support and resistance
        function identifySupportResistance(data) {
            if (data.high.length < 10) {
                // If less than 10 data points, use all available
                const highs = data.high;
                const lows = data.low;
                const resistance = Math.max(...highs);
                const support = Math.min(...lows);
                return { resistance, support };
            }

            const highs = data.high.slice(-10);
            const lows = data.low.slice(-10);
            
            const resistance = Math.max(...highs);
            const support = Math.min(...lows);
            
            return { resistance, support };
        }

        // Generate prediction based on analysis
        function generatePrediction(analysis, timeframe) {
            const { ema, rsi, stochastic, candlestick, trend } = analysis;
            const strategy = analysis.strategy;
            
            let score = 0;
            let reasons = [];
            
            // EMA analysis
            if (ema.fast > ema.slow) {
                score += 2;
                reasons.push('EMA السريع أعلى من EMA البطيء (إشارة شراء)');
            } else if (ema.fast < ema.slow) {
                score -= 2;
                reasons.push('EMA السريع أقل من EMA البطيء (إشارة بيع)');
            }
            
            // RSI analysis
            if (rsi > strategy.rsi.ob) {
                score -= 2;
                reasons.push(`RSI في منطقة ذروة شراء (${rsi.toFixed(2)} > ${strategy.rsi.ob})`);
            } else if (rsi < strategy.rsi.os) {
                score += 2;
                reasons.push(`RSI في منطقة ذروة بيع (${rsi.toFixed(2)} < ${strategy.rsi.os})`);
            } else {
                reasons.push(`RSI في النطاق العادل (${rsi.toFixed(2)})`);
            }
            
            // Stochastic analysis
            if (stochastic && stochastic.k > 80 && stochastic.d > 80) {
                score -= 2;
                reasons.push('Stochastic في منطقة ذروة شراء');
            } else if (stochastic && stochastic.k < 20 && stochastic.d < 20) {
                score += 2;
                reasons.push('Stochastic في منطقة ذروة بيع');
            }
            
            // Candlestick pattern
            if (candlestick.pattern === 'bullish') {
                score += 1;
                reasons.push('نموذج شمعة صاعد');
            } else if (candlestick.pattern === 'bearish') {
                score -= 1;
                reasons.push('نموذج شمعة هابط');
            }
            
            // Trend analysis
            if (trend === 'uptrend') score += 1;
            else if (trend === 'downtrend') score -= 1;
            
            // Calculate confidence based on absolute score
            let confidence = Math.min(95, 60 + Math.abs(score) * 7);
            confidence = Math.max(55, confidence); // Minimum 55% confidence
            
            let prediction = 'wait';
            if (score > 1) prediction = 'buy';
            else if (score < -1) prediction = 'sell';
            
            return {
                direction: prediction,
                confidence: Math.round(confidence),
                reasons: reasons,
                analysis: analysis
            };
        }

        // Display prediction results
        function displayPrediction(prediction, analysis) {
            const resultDiv = document.getElementById('predictionResult');
            const detailsDiv = document.getElementById('predictionDetails');
            
            // Clear previous results
            resultDiv.className = 'prediction-box';
            resultDiv.innerHTML = '';
            resultDiv.style.display = ''; // Make sure it's visible
            
            // Add prediction class
            if (prediction.direction === 'buy') {
                resultDiv.classList.add('prediction-up');
            } else if (prediction.direction === 'sell') {
                resultDiv.classList.add('prediction-down');
            } else {
                resultDiv.classList.add('prediction-wait');
            }
            
            // Create prediction text
            const directionText = prediction.direction === 'buy' ? '📈 صعود' : 
                                prediction.direction === 'sell' ? '📉 هبوط' : '⏸️ أنتظار';
            const confidenceText = `نسبة الثقة: ${prediction.confidence}%`;
            
            resultDiv.innerHTML = `
                <div class="prediction-text">${directionText}</div>
                <div class="confidence">${confidenceText}</div>
                <div class="current-price">السعر الحالي: ${analysis.currentPrice.toFixed(5)}</div>
            `;
            
            // Auto-hide after 5 seconds
            setTimeout(() => {
                resultDiv.classList.add('fade-out');
                setTimeout(() => {
                    resultDiv.style.display = 'none';
                }, 5000);
            }, 5000);
            
            // Show details
            detailsDiv.innerHTML = createDetailsHTML(prediction, analysis);
            detailsDiv.classList.remove('hidden');
        }

        // Create details HTML
        function createDetailsHTML(prediction, analysis) {
            const { ema, rsi, stochastic, candlestick, supportResistance, currentPrice } = analysis;
            
            return `
                <div class="detail-item">
                    <span class="detail-label">تحليل EMA:</span>
                    <span class="detail-value">السريع: ${ema.fast.toFixed(5)}, البطيء: ${ema.slow.toFixed(5)}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">تحليل RSI (${analysis.strategy.rsi.period}):</span>
                    <span class="detail-value">${rsi.toFixed(2)}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">تحليل Stochastic:</span>
                    <span class="detail-value">K: ${stochastic.k.toFixed(2)}, D: ${stochastic.d.toFixed(2)}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">نموذج الشمعة:</span>
                    <span class="detail-value">${candlestick.pattern}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">مستوى المقاومة:</span>
                    <span class="detail-value">${supportResistance.resistance.toFixed(5)}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">مستوى الدعم:</span>
                    <span class="detail-value">${supportResistance.support.toFixed(5)}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">السعر الحالي:</span>
                    <span class="detail-value">${currentPrice.toFixed(5)}</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">أسباب التنبؤ:</span>
                </div>
                <ul style="margin-top: 10px; text-align: right;">
                    ${prediction.reasons.map(reason => `<li style="margin-bottom: 5px; color: var(--text-secondary);">${reason}</li>`).join('')}
                </ul>
            `;
        }

        // Event listeners
        document.getElementById('pairSelect').addEventListener('change', function() {
            // Hide previous prediction when pair changes
            const resultDiv = document.getElementById('predictionResult');
            if (resultDiv) {
                resultDiv.style.display = 'none';
                resultDiv.classList.remove('fade-out'); // Remove fade class if it was added
            }
            const detailsDiv = document.getElementById('predictionDetails');
            if (detailsDiv) {
                detailsDiv.classList.add('hidden');
            }
            updateStatus('تم تغيير زوج العملات. اختر إطار زمني وانقر على تحليل.');
        });

        // Initialize page when loaded
        document.addEventListener('DOMContentLoaded', initPage);