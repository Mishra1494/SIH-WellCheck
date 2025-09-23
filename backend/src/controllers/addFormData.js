import { db } from '../config/db.js';
import { diseaseReportsTable } from '../DB/schema.js';
import { eq } from 'drizzle-orm';
import { sendSms } from '../utils/twilio/sendFormData.js';
import { objectToString } from '../utils/objectToString.js';

/**
 */
export const getAllReports = async (req, res) => {
    try {
        const allReports = await db.select().from(diseaseReportsTable);
        res.status(200).json(allReports);
    } catch (error) {
        console.log("Error fetching disease reports", error);
        res.status(500).json({ error: "Internal server error" });
    }
};

/**
 * Add a new disease report
 */
export const addReport = async (req, res) => {
    try {
        console.log('📥 Received disease report data:', req.body);

        const {
            patient_name,
            phone_no,
            age_group,
            latitude,
            longitude,
            location_accuracy,
            symptoms,
            onset_date,
            severity,
            description,
            water_source,
            reported_by,
        } = req.body;

        // Validate required fields
        if (!patient_name || !phone_no || !age_group || !symptoms || !onset_date || !severity || !water_source || !reported_by) {
            return res.status(400).json({ error: "Required fields are missing" });
        }

        const newDiseaseReport = await db.insert(diseaseReportsTable).values({
            patientName: patient_name,
            ageGroup: age_group,
            phoneNo: phone_no,
            latitude,
            longitude,
            locationAccuracy: location_accuracy,
            symptoms,
            onsetDate: onset_date,
            severity,
            description: description || '',
            waterSource: water_source,
            reportedBy: reported_by
        }).returning();

        console.log('Disease report added:', newDiseaseReport[0]);

        // Send SMS notification
        await sendSms(objectToString(newDiseaseReport[0]));

        res.status(201).json({
            success: true,
            message: 'Disease report submitted successfully',
            data: newDiseaseReport[0]
        });

    } catch (error) {
        console.log("Error adding disease report", error);
        res.status(500).json({ error: "Internal server error" });
    }
};

/**
 * Get reports by worker ID
 */
export const getReportsByWorkerId = async (req, res) => {
    try {
        const { workerId } = req.params;

        const workerReports = await db.select().from(diseaseReportsTable).where(
            eq(diseaseReportsTable.reportedBy, workerId)
        );

        res.status(200).json(workerReports);
    } catch (error) {
        console.log("Error fetching worker reports", error);
        res.status(500).json({ error: "Internal server error" });
    }
};
