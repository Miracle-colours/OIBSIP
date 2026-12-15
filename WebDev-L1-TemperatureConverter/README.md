# Temperature Converter

A responsive temperature conversion tool that allows users to convert values between Celsius, Fahrenheit, and Kelvin.

The application provides accurate conversions, input validation, and a dynamic interface that responds to different temperature ranges.

## Features

- **Three Temperature Scales:** Convert between Celsius (°C), Fahrenheit (°F), and Kelvin (K).
- **Multiple Conversion Options:** Display conversions to both other temperature scales simultaneously or select a specific output unit.
- **Real-Time Validation:** Provides feedback when users enter invalid temperature values.
- **Absolute Zero Validation:** Prevents temperatures below absolute zero.
- **Auto-Convert:** Automatically updates conversion results as the user types.
- **Quick Presets:** Includes commonly used temperature values for quick testing.
- **Copy Results:** Copy individual conversion results to the clipboard.
- **Thermal Indicators:** Dynamically changes the interface accent colour and displays descriptive temperature states.
- **Clear Function:** Resets the input and conversion results.
- **Responsive Design:** Adapts to different screen sizes.

## Technologies Used

- HTML5
- CSS3
- JavaScript (Vanilla JS)
- Google Fonts (Inter and JetBrains Mono)

## How to Run the Project

### 1. Clone the repository

```bash
git clone https://github.com/Miracle-colours/OIBSIP.git
```

### 2. Open the project folder

```bash
cd TemperatureConverter
```

### 3. Run the application

Open `index.html` in your browser, or use the Live Server extension in Visual Studio Code.

No additional dependencies or installation are required.

## How to Use

1. Enter a temperature value.
2. Select the input unit: Celsius, Fahrenheit, or Kelvin.
3. Choose whether to convert to all available units or a specific unit.
4. Click **Convert** to display the result.
5. Alternatively, enable **Auto-convert** for automatic updates.
6. Use the preset buttons to test common temperature values.
7. Click **Clear** to reset the converter.

## Validation and Accuracy

The converter validates numeric input and checks that temperatures do not fall below absolute zero:

- Celsius: −273.15 °C
- Fahrenheit: −459.67 °F
- Kelvin: 0 K

It also handles decimal and scientific notation, formats conversion results, and accounts for small floating-point inaccuracies.

## Author

**Elvis Colours**

- GitHub: [Miracle-colours](https://github.com/Miracle-colours)

---

Built with HTML, CSS and JavaScript.
