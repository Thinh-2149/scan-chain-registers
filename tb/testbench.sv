`timescale 1ns/1ps
module testbench;
  logic clk=0, reset=1;
  logic capture=0, shift=0, serial_in=0; logic [7:0] parallel_in=8'ha5; wire [7:0] q; wire serial_out;
  scan_chain_registers dut(.*);
  task tick;
    begin #2; clk=1; #2; clk=0; #2; end
  endtask
  initial begin
    $dumpfile("build/trace.vcd");
    $dumpvars(0,testbench);
    tick;
    reset=0;
    capture=1; tick; capture=0; if(q!==8'ha5) $fatal;
for(integer i=0;i<8;i++) begin
  $display("ROW %0d %02h %b",i,q,serial_out);
  if(serial_out!==parallel_in[i]) $fatal;
  shift=1; tick;
end
if(q!==0) $fatal;
    reset=1; tick; reset=0; capture=0; shift=1; serial_in=1; repeat(8) tick;
if(q!==8'hff) $fatal(1,"Serial fill failed");
serial_in=0; tick; reset=1; tick;
if(q!==0) $fatal(1,"Reset during shift");
    $display("CHECK_OK");
    $finish;
  end
endmodule
