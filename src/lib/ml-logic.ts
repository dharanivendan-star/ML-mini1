// Simple Linear Regression simulation for demo purposes
// In a real app, this would call a backend or use a pre-trained model JSON
export const predictTrafficVolume = (features: {
  temp: number;
  rain_1h: number;
  clouds_all: number;
  hour: number;
  day_of_week: number;
  is_holiday: boolean;
}) => {
  // Base volume
  let volume = 2000;

  // Hour effect (Peak hours: 7-9 AM, 4-6 PM)
  if ((features.hour >= 7 && features.hour <= 9) || (features.hour >= 16 && features.hour <= 18)) {
    volume += 3000;
  } else if (features.hour >= 22 || features.hour <= 5) {
    volume -= 1500;
  }

  // Weekend effect
  if (features.day_of_week >= 5) {
    volume -= 1000;
  }

  // Weather effect
  volume -= features.rain_1h * 50;
  volume -= (features.clouds_all / 100) * 200;
  
  // Holiday effect
  if (features.is_holiday) {
    volume -= 2000;
  }

  // Temperature effect (extreme temps reduce volume slightly)
  const tempCelsius = features.temp - 273.15;
  if (tempCelsius < 0 || tempCelsius > 35) {
    volume -= 300;
  }

  return Math.max(500, Math.round(volume + (Math.random() * 200 - 100)));
};

export const generateMockData = (count: number) => {
  return Array.from({ length: count }, (_, i) => {
    const actual = Math.floor(Math.random() * 5000) + 500;
    const noise = (Math.random() - 0.5) * 500;
    return {
      id: i,
      actual,
      predicted: Math.max(500, Math.round(actual + noise)),
      hour: i % 24
    };
  });
};
