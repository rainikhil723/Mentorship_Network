const socketHandler = (io) => {
    io.on("connection", (socket) => {
        console.log(`🟢 User Connected via Socket: ${socket.id}`);

        // Room join karna (connectionId ko room id ki tarah use karenge)
        socket.on("join_room", (roomId) => {
            socket.join(roomId);
            console.log(`User ${socket.id} joined room: ${roomId}`);
        });

        // Naya message receive karna aur doosre user ko bhejna
        socket.on("send_message", (data) => {
            // data object me { room, sender, text } aayega frontend se
            socket.to(data.room).emit("receive_message", data);
        });

        socket.on("disconnect", () => {
            console.log(`🔴 User Disconnected: ${socket.id}`);
        });
    });
};

module.exports = socketHandler;