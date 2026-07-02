class ApiResponse {
    constructor(statusCode, data, message = 'Success') {
        this.statusCode = statusCode;
        this.data = data;
        this.message = message;
        this.success = statusCode < 400;
    }

    static success(statusCode, data, message) {
        return new ApiResponse(statusCode, data, message);
    }

    static error(statusCode, message, data = null) {
        return new ApiResponse(statusCode, data, message);
    }

    send(res) {
        return res.status(this.statusCode).json({
            success: this.success,
            message: this.message,
            data: this.data
        });
    }
}

module.exports = ApiResponse;