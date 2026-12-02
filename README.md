# Scan Chain Register Bank

Capture loads the eight flip-flops together. A shift moves Q7 toward Q0 and inserts serial_in at Q7. Read serial_out before the edge to recover the outgoing bit.

[Open the interactive demo](https://thinh-2149.github.io/scan-chain-registers/) · [GitHub Actions](https://github.com/Thinh-2149/scan-chain-registers/actions/workflows/verify.yml)

## Circuit

```mermaid
flowchart LR
    A["Eight parallel inputs"] --> B["Capture / shift mux"] --> C["Eight flip-flops"] --> D["Serial output Q0"]
```

## Signal interface

| Signal | Direction | Width (bits) | Meaning |
| --- | --- | --- | --- |
| `clk` | in | 1 | Rising-edge clock. |
| `reset` | in | 1 | Active-high synchronous reset. |
| `capture`, `shift` | in | 1 | Capture has priority over shifting. |
| `serial_in` | in | 1 | Bit shifted into Q7. |
| `parallel_in` | in | 8 | Word captured on a rising edge. |
| `q` | out | 8 | Stored parallel word. |
| `serial_out` | out | 1 | Current Q0 before the next shift. |

Clock and reset are synchronous to the rising edge. Apply reset for at least one rising edge before driving a transaction.

## Experiments and checks

- **Read out A5.** Capture a byte and shift it out LSB first. Serial history 1 0 1 0 0 1 0 1. Register 00.
- **Fill from one pin.** Clock eight ones into an empty chain. After eight shifts the register is FF.
- **Reset mid-shift.** Clear a partially shifted word. All eight stages cleared on reset.

The interactive controls run a JavaScript model. Open **Recorded RTL samples** to inspect captured simulator output for the deployed commit. Capture A5, then shift eight zeros in. Each row is sampled before its shift.

## Reproduce

Install Icarus Verilog, Yosys, Node.js and Bash. From the repository root run

```sh
bash verify.sh
python3 -m http.server 8000 --directory dist
```

Open `http://localhost:8000/` to explore the locally built page. The self-checking SystemVerilog testbench stops on an incorrect result. Yosys synthesizes the top module and runs `check -assert` on its netlist. The `rtl-verification` artifact includes the VCD waveform, CSV and JSON samples, simulation and synthesis logs, and the synthesized JSON netlist. The final Actions job opens the deployed revision at 390 px, runs all three browser scenarios and validates the source link and recorded samples.
