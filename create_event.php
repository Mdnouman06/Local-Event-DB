<?php
// create_event.php 
include 'db_connect.php';

$eventName = $data['eventName'];
$eventDate = $data['eventDate'];
$eventTickets = $data['eventTickets'];
$eventVenueId = $data['eventVenueId'];
$organizerId = $data['organizerId'];

// Simple query
$sql = "INSERT INTO Event (Event_Name, Start_Date, Total_Tickets, Venue_ID, Organizer_ID) 
        VALUES ('$eventName', '$eventDate', $eventTickets, $eventVenueId, $organizerId)";

if ($conn->query($sql) === TRUE) {
    echo json_encode(['status' => 'success', 'message' => 'Event created!']);
} else {
    // This will show you the error if something fails
    echo json_encode(['status' => 'error', 'message' => 'Failed to create event: ' . $conn->error]);
}

$conn->close();
?>