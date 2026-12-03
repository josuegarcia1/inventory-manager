-- Only run against dedicated, migrated, empty demo database.
DO $$ BEGIN
LOCK TABLE public."Category",public."Product",public."StockMovement" IN ACCESS EXCLUSIVE MODE;
IF EXISTS(SELECT 1 FROM public."Category") OR EXISTS(SELECT 1 FROM public."Product") OR EXISTS(SELECT 1 FROM public."StockMovement") THEN RAISE EXCEPTION 'Seed requires empty tables'; END IF;
WITH fixture(category,sku,name,received,issued,min_stock,received_at) AS (VALUES ('Microcontroladores','MC-001','ESP32 DevKit',50,8,10,'2026-11-20T09:00:00.000Z'::timestamp),
('Microcontroladores','MC-002','Arduino Uno',32,4,8,'2026-11-20T10:00:00.000Z'::timestamp),
('Microcontroladores','MC-003','Raspberry Pi Pico',16,12,5,'2026-11-20T11:00:00.000Z'::timestamp),
('Sensores','SN-001','Sensor ultrasónico HC-SR04',30,25,8,'2026-11-21T09:00:00.000Z'::timestamp),
('Sensores','SN-002','Sensor de temperatura DHT22',40,7,10,'2026-11-21T10:00:00.000Z'::timestamp),
('Sensores','SN-003','Sensor de corriente ACS712',18,3,5,'2026-11-21T11:00:00.000Z'::timestamp),
('Herramientas','HT-001','Multímetro digital',12,9,5,'2026-11-22T09:00:00.000Z'::timestamp),
('Herramientas','HT-002','Estación de soldadura',10,2,3,'2026-11-22T10:00:00.000Z'::timestamp),
('Herramientas','HT-003','Crimpadora de terminales',15,6,4,'2026-11-22T11:00:00.000Z'::timestamp),
('Componentes','CP-001','Relé de 5 V',50,14,10,'2026-11-23T09:00:00.000Z'::timestamp),
('Componentes','CP-002','Protoboard 830 puntos',24,19,5,'2026-11-23T10:00:00.000Z'::timestamp),
('Componentes','CP-003','Fuente de alimentación 12 V',20,6,5,'2026-11-23T11:00:00.000Z'::timestamp)),
cats AS (INSERT INTO public."Category"("name") SELECT DISTINCT category FROM fixture RETURNING id,name),
products AS (INSERT INTO public."Product"("sku","name","categoryId","stock","minStock","updatedAt") SELECT f.sku,f.name,c.id,f.received-f.issued,f.min_stock,CURRENT_TIMESTAMP FROM fixture f JOIN cats c ON c.name=f.category RETURNING id,sku)
INSERT INTO public."StockMovement"("productId","type","quantity","reason","createdAt")
SELECT p.id,'IN'::public."MovementType",f.received,'Recepción inicial ficticia',f.received_at FROM products p JOIN fixture f USING(sku)
UNION ALL SELECT p.id,'OUT'::public."MovementType",f.issued,'Consumo de taller ficticio',f.received_at+interval '1 day' FROM products p JOIN fixture f USING(sku);
END $$;
