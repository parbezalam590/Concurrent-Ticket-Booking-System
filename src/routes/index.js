const express = require("express");
const router = express.Router();

// In-memory seat storage
// Example: 10 seats with id 1-10
let seats = Array.from({ length: 10 }, (_, i) => ({
  id: i + 1,
  status: "available", // available, locked, booked
  lockedBy: null,
  lockExpiresAt: null,
}));

// Utility: unlock expired seats
function unlockSeats() {
  const now = Date.now();
  seats.forEach(seat => {
    if (seat.status === "locked" && seat.lockExpiresAt <= now) {
      seat.status = "available";
      seat.lockedBy = null;
      seat.lockExpiresAt = null;
    }
  });
}

// GET all seats
router.get("/seats", (req, res) => {
  unlockSeats(); // check for expired locks
  res.json(seats);
});

// POST lock a seat
router.post("/seats/:id/lock", (req, res) => {
  unlockSeats();
  const seatId = parseInt(req.params.id);
  const user = req.body.user; // user identifier
  const seat = seats.find(s => s.id === seatId);

  if (!seat) return res.status(404).json({ message: "Seat not found" });
  if (seat.status === "booked") return res.status(400).json({ message: "Seat already booked" });
  if (seat.status === "locked") return res.status(400).json({ message: "Seat already locked" });

  seat.status = "locked";
  seat.lockedBy = user;
  seat.lockExpiresAt = Date.now() + 60000; // lock expires in 1 minute

  res.json({ message: `Seat ${seatId} locked for user ${user}`, seat });
});

// POST confirm booking
router.post("/seats/:id/confirm", (req, res) => {
  unlockSeats();
  const seatId = parseInt(req.params.id);
  const user = req.body.user;
  const seat = seats.find(s => s.id === seatId);

  if (!seat) return res.status(404).json({ message: "Seat not found" });
  if (seat.status !== "locked") return res.status(400).json({ message: "Seat is not locked" });
  if (seat.lockedBy !== user) return res.status(403).json({ message: "Seat locked by another user" });

  seat.status = "booked";
  seat.lockedBy = null;
  seat.lockExpiresAt = null;

  res.json({ message: `Seat ${seatId} successfully booked by ${user}`, seat });
});

module.exports = router;
