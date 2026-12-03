// Fictional workshop inventory.
const categories = [
  { name: "Microcontroladores", items: [
    ["MC-001","ESP32 DevKit",50,8,10],["MC-002","Arduino Uno",32,4,8],["MC-003","Raspberry Pi Pico",16,12,5]
  ]},
  { name: "Sensores", items: [
    ["SN-001","Sensor ultrasónico HC-SR04",30,25,8],["SN-002","Sensor de temperatura DHT22",40,7,10],["SN-003","Sensor de corriente ACS712",18,3,5]
  ]},
  { name: "Herramientas", items: [
    ["HT-001","Multímetro digital",12,9,5],["HT-002","Estación de soldadura",10,2,3],["HT-003","Crimpadora de terminales",15,6,4]
  ]},
  { name: "Componentes", items: [
    ["CP-001","Relé de 5 V",50,14,10],["CP-002","Protoboard 830 puntos",24,19,5],["CP-003","Fuente de alimentación 12 V",20,6,5]
  ]}
];
module.exports = { categories };
