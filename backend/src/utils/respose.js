// 1. Send Success Response Msg

const sendSuccess = (res, message = "Success") => {
    return res.status(200).json({
        success: true,
        message
    })
}

// 2. Create successfull Response Msg

const sendCreated = (res, message = "create Successfull") => {
    return res.status(201).json({
        success: true,
        message
    })
}

// 3. Send BadRequest Response Msg

const sendBadRequest = (res, message = "Bad Request") => {
    return res.status(400).json({
        success: false,
        message
    })
}

// 4. Resource Not Found Response Msg

const sendNotFound = (res, message = "Resource Not found") => {
    return res.status(404).json({
        success: false,
        message
    })
}

// 5. Send Conflict Response Msg

const sendConflict = (res, message = "data already exist") => {
    return res.status(409).json({
        success: false,
        message
    })
}


// 6. Send internal server resposne

const sendServerError = (res, message = "internal server error") => {
    return res.status(500).json({
        success: false,
        message
    })
}


export {
    sendSuccess,
    sendBadRequest,
    sendConflict,
    sendCreated,
    sendNotFound,
    sendServerError
}