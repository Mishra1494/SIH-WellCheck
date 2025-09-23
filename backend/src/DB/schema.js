import { pgTable , serial , text , timestamp ,integer, jsonb, decimal} from "drizzle-orm/pg-core";

export const diseaseReportsTable = pgTable("disease_reports" ,{
    id : serial("id").primaryKey(),
    patientName : text("patient_name").notNull(),
    ageGroup : text("age_group").notNull(),
    phoneNo : text("phone_no").notNull(),
    latitude: decimal("latitude", { precision: 10, scale: 8 }),
    longitude: decimal("longitude", { precision: 11, scale: 8 }),
    locationAccuracy: decimal("location_accuracy", { precision: 10, scale: 2 }),
    symptoms: jsonb("symptoms").notNull(), // Array of symptom values
    onsetDate: text("onset_date").notNull(),
    severity: text("severity").notNull(),
    description: text("description"),
    waterSource: text("water_source").notNull(),
    reportedBy: text("reported_by"), // ASHA worker name if needed
    createdAt : timestamp("created_at").defaultNow()
})

import squile3 from "sqlite3";
// squile3();

