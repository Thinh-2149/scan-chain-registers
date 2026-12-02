module scan_chain_registers(
  input logic clk, reset, capture, shift, serial_in,
  input logic [7:0] parallel_in,
  output logic [7:0] q,
  output logic serial_out
);
  assign serial_out = q[0];
  always_ff @(posedge clk) begin
    if (reset) q <= 0;
    else if (capture) q <= parallel_in;
    else if (shift) q <= {serial_in, q[7:1]};
  end
endmodule
