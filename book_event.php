<?php
// book_event.php 
include 'db_connect.php';

$user_id = $data['userId'];
$event_id = $data['eventId'];


// CHECK if there are any tickets left.
$sql_check = "SELECT Total_Tickets FROM Event WHERE Event_ID = $event_id";
$result = $conn->query($sql_check);
$event = $result->fetch_assoc();

$tickets_left = $event['Total_Tickets'];


// Make a decision in PHP.
if ($tickets_left > 0) {
    
    //  There are tickets
    
    // First subtract 1 from the Event table
    $sql_update = "UPDATE Event SET Total_Tickets = Total_Tickets - 1 WHERE Event_ID = $event_id";
    $conn->query($sql_update);
    
    // Second add the booking to the Booking table
    $sql_insert = "INSERT INTO Booking (User_ID, Event_ID) VALUES ($user_id, $event_id)";
    $conn->query($sql_insert);
    
    // Send a success message
    echo json_encode(['status' => 'success', 'message' => 'Event booked!']);
    
} else {
    
    //  No tickets left
    
    //  send a "Sold Out" message. We don't run any other queries.
    echo json_encode(['status' => 'error', 'message' => 'Sorry, this event is sold out!']);
}

$conn->close();
?>