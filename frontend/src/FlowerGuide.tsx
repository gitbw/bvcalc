export default function FlowerGuide() {
  return (
    <details className="panel guide" id="method">
      <summary>How it works</summary>

      <h3>What the calculator estimates</h3>
      <p>The PID reads a sensor at the heater. Air passes through the heated balls and then through the bowl, so the number on the controller is different from the temperature at the flower. BVCalc uses an offset model to estimate that gap.</p>
      <p><strong>Estimated flower temperature = PID setting − (base offset + adjustments).</strong> To work backwards, add the same total offset to the target temperature.</p>
      <p>For example, the Universal Baller profile starts with an 85°F offset. A slow draw with a 30-second heat soak, 200 mg of cured flower, and a 475°F controller setting gives an estimated 405°F: 475 − (85 − 15).</p>

      <h3>Why devices differ</h3>
      <p>Injector heads typically sit inside the bowl opening and direct air through a narrower path. Diffuser heads typically sit over the bowl and spread the airflow over a wider area. In the built-in profiles, injector offsets range from 165 to 175°F and diffuser offsets from 75 to 110°F. The bowl and screen can change the gap on a given setup.</p>
      <p><strong>Thermal mass:</strong> The heat stored as the balls warm scales with their mass, specific heat, and temperature change (<var>Q = mcΔT</var>). For the same material, count alone doesn't tell you the mass: ball volume scales with the cube of diameter. A load of 500 two-millimeter balls has less ball material than 230 three-millimeter balls.</p>
      <p><strong>Airflow and surface area:</strong> Convective heat transfer depends on exposed area, the temperature difference, and how air moves past the balls. At equal solid volume, smaller balls provide more total surface area. Packing, draw speed, bowl geometry, and the screen also affect real heat transfer.</p>

      <h3>Flower adjustments</h3>
      <p>These rules approximate how your setup and draw affect the temperature gap. A positive adjustment makes the estimated flower temperature lower at the same PID setting. Values here are differences in °F.</p>
      <dl className="adjustment-guide">
        <div><dt>Draw speed</dt><dd>Slow: 0 · Moderate: +10 · Fast: +25</dd></div>
        <div><dt>Heat soak</dt><dd>Under 15 s: 0 · 15–29 s: −8 · 30 s or longer: −15</dd></div>
        <div><dt>Load size</dt><dd>Up to 100 mg: −5 · Between 100 and 400 mg: 0 · 400 mg or more: +10</dd></div>
        <div><dt>Flower condition</dt><dd>Dry: −5 · Cured: 0 · Sticky: +10</dd></div>
      </dl>

      <h3>Source notes and calibration</h3>
      <p>The RubyTwist and Universal Baller offsets are based on community thermocouple reports. The other profile offsets are community estimates. Treat all of them as starting points for your own setup.</p>
      <p>For more on ball vape setups and temperature measurements, see <a href="https://vgoodiez.com/">VGoodiEZ</a>, the <a href="https://fuckcombustion.com/">FuckCombustion forums</a>, and Ritual Colorado.</p>
      <p>A probe in the bowl can help characterize your setup, but its position, the bowl, and the draw matter. If you have a temperature measurement, a starting base offset is PID minus measured temperature minus the modeled adjustments for that run. Save it under Advanced settings. Flower color alone can't establish an exact temperature.</p>
    </details>
  )
}
