import React from "react";

interface Props {
    author: string;
    message: string;
}

const IncomingMessage: React.FC<Props> = ({ author, message }) => {
    return (
        <div className="card border-light mb-3 shadow-sm">
            <div className="card-header bg-light">
                <strong className="text-primary">{author}</strong>
                <small className="text-muted float-end">
                    {new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </small>
            </div>
            <div className="card-body">
                <p className="card-text mb-0">{message}</p>
            </div>
        </div>
    );
};

export default IncomingMessage;