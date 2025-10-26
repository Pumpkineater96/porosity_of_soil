# **App Name**: SensorView

## Core Features:

- Firebase Configuration: Provide input fields for Firebase project ID and a connect button to establish a connection.
- Real-time Data Fetching: Continuously fetch the sensor data using Firebase REST API (GET requests).
- Soil Moisture Chart: Visualize soil moisture percentage over time using a line chart; display the latest 50-100 readings and automatically update the chart when new data arrives.
- Temperature and Humidity Chart: Visualize temperature and humidity over time using a dual Y-axis line chart; display the latest 50-100 readings and automatically update the chart when new data arrives.
- Data Table Display: Show all sensor readings in a scrollable table with columns for datetime, temperature, humidity, soil_moisture_percent, and soil_moisture_raw, with the most recent readings at the top and pagination for large datasets.
- CSV Export: Implement a button to export all Firebase data to a CSV file, including headers for timestamp, datetime, temperature, humidity, soil_moisture_percent, and soil_moisture_raw; the filename format should be sensor_data_YYYYMMDD_HHMMSS.csv.
- AI Insights Generation: Generate an LLM based natural language insight from the current state of the sensor outputs. The tool may be used for early detection of risks to the environment or property based on patterns it detects, if any. 

## Style Guidelines:

- Primary color: Teal (#008080), providing a calming, reliable feeling that relates to the natural world.
- Background color: Very light greenish-blue (#E0F8F7), same hue family as the primary.
- Accent color: Cyan (#00FFFF) - saturated, complements teal well to make a high contrast with it.
- Body and headline font: 'Inter', a grotesque-style sans-serif for a clean, modern aesthetic.
- Code font: 'Source Code Pro' for displaying code snippets.
- Use minimalistic icons representing sensor data, such as thermometers, moisture drops, etc.
- Card-based layout using CSS Grid/Flexbox for responsiveness on different screen sizes.
- Smooth transitions and loading animations for a better user experience.