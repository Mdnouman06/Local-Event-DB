<?php
// delete_event.php 
include 'db_connect.php';

$event_id = $data['eventId'];

// Step 1: Delete all bookings for this event 
$sql_delete_bookings = "DELETE FROM Booking WHERE Event_ID = $event_id";

if ($conn->query($sql_delete_bookings) === TRUE) {
    
    // Step 2: Now we can safely delete the event
    $sql_delete_event = "DELETE FROM Event WHERE Event_ID = $event_id";
    
    if ($conn->query($sql_delete_event) === TRUE) {
        echo json_encode(['status' => 'success', 'message' => 'Event deleted!']);
    } else {
        echo json_encode(['status' => 'error', 'message' => 'Failed to delete event.']);
    }

} else {
    echo json_encode(['status' => 'error', 'message' => 'Failed to clear bookings for event.']);
}

$conn->close();
?>