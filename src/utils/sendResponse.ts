import type { Response } from "express";

type TResponse<T> = {
    status: number,
    success: boolean,
    message: string,
    data?: T,
    error?: any
}


const send_response = <T>(res: Response, data: TResponse<T>) => {
     return res.status(data.status).json({
        success: data.success,
        message: data.message,
        data: data.data,
        error: data.error
     })
}

export default send_response;