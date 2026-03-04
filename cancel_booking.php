<?php
// cancel_booking.php 
include 'db_connect.php';

$booking_id = $data['bookingId'];

$sql = "DELETE FROM Booking WHERE Booking_ID = $booking_id";

if ($conn->query($sql) === TRUE) {
    echo json_encode(['status' => 'success', 'message' => 'Booking canceled!']);
} else {
    echo json_encode(['status' => 'error', 'message' => 'Failed to cancel booking.']);
}

$conn->close();
?>