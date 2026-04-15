import Doctor from '../models/Doctor.js';

export const approveDoctor = async (req, res) => {
  try {
    // 1. Get the doctor's ID from the URL
    const doctorId = req.params.id;

    // 2. Find the doctor and update their isApproved status to true
    const updatedDoctor = await Doctor.findByIdAndUpdate(
      doctorId,
      { isApproved: true },
      { returnDocument: 'after' }// This tells Mongoose to return the updated doctor data
    );

    // 3. If the doctor doesn't exist, return a 404 error
    if (!updatedDoctor) {
      return res.status(404).json({ message: "Doctor not found." });
    }

    // 4. Send success response
    res.status(200).json({
      message: "Doctor approved successfully.",
      doctor: {
        id: updatedDoctor._id,
        fullName: updatedDoctor.fullName,
        isApproved: updatedDoctor.isApproved
      }
    });

  } catch (error) {
    console.error("💥 ADMIN ERROR:", error);
    res.status(500).json({ message: "Server error while approving doctor", error: error.message });
  }
};
// GET ALL UNAPPROVED DOCTORS
export const getUnapprovedDoctors = async (req, res) => {
  try {
    // Find all doctors where isApproved is false
    const doctors = await Doctor.find({ isApproved: false });
    res.status(200).json(doctors);
  } catch (error) {
    console.error("💥 ERROR FETCHING DOCTORS:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// REJECT DOCTOR
export const rejectDoctor = async (req, res) => {
  try {
    const doctorId = req.params.id;
    const deletedDoctor = await Doctor.findByIdAndDelete(doctorId);

    if (!deletedDoctor) {
      return res.status(404).json({ message: "Doctor not found." });
    }

    res.status(200).json({ message: "Doctor registration rejected and deleted." });
  } catch (error) {
    console.error("💥 ERROR REJECTING DOCTOR:", error);
    res.status(500).json({ message: "Server error while rejecting doctor", error: error.message });
  }
};

// GET ALL DOCTORS
export const getAllDoctors = async (req, res) => {
  try {
    const doctors = await Doctor.find({});
    res.status(200).json(doctors);
  } catch (error) {
    console.error("💥 ERROR FETCHING ALL DOCTORS:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};