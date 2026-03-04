<?php
// get_event_for_edit.php
include 'db_connect.php';

$event_id = isset($_GET['id']) ? intval($_GET['id']) : 0;

$sql = "
    SELECT 
        Event_Name, 
        Start_Date,
        Total_Tickets,
        Venue_ID
    FROM Event
    WHERE Event_ID = $event_id
";

$result = $conn->query($sql);
$event_data = $result->fetch_assoc();

echo json_encode($event_data);
$conn->close();
?>