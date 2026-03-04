<?php
// get_my_events.php 
include 'db_connect.php';

$user_id = isset($_GET['userId']) ? intval($_GET['userId']) : 0;

$sql = "
    SELECT Event_ID, Event_Name, Start_Date, Total_Tickets 
    FROM Event
    WHERE Organizer_ID = $user_id
    ORDER BY Start_Date DESC
";

$result = $conn->query($sql);
$events = [];

while($row = $result->fetch_assoc()) {
    $events[] = $row;
}
echo json_encode($events);
$conn->close();
?>