import './App.css'
import 'bootstrap/dist/css/bootstrap.min.css'
import React, {useEffect, useState} from "react";
import IncomingMessage from "./components/IncomingMessage/IncomingMessage.tsx";
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const App = () => {
    const URL = 'http://146.185.154.90:8000/messages';
    const [messages, setMessages] = useState<IMessage[]>([]);
    const [author, setAuthor] = useState('');
    const [text, setText] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const fetchMessages = async () => {
        try {
            const response = await fetch(URL);

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data: IMessage[] = await response.json();

            const sortedMessages = [...data].sort((a, b) => {
                return a._id.localeCompare(b._id);
            });

            const recentMessages = sortedMessages.slice(-30);
            setMessages(recentMessages);

        } catch (e) {
            console.error('Ошибка при загрузке сообщений:', e);
            toast.error("Ошибка загрузки сообщений");
        }
    };

    useEffect(() => {
        fetchMessages();

        const interval = setInterval(fetchMessages, 2000);

        return () => clearInterval(interval);
    }, []);

    const sendMessage = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();

        if (!author.trim()) {
            toast.warning("Введите ваше имя");
            return;
        }

        if (!text.trim()) {
            toast.warning("Введите сообщение");
            return;
        }

        setIsLoading(true);

        try {
            const response = await fetch(URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    author: author.trim(),
                    message: text.trim(),
                }),
            });

            if (response.ok) {
                setText('');
                toast.success("Сообщение отправлено!");

                setTimeout(() => {
                    fetchMessages();
                }, 500);

            } else {
                const errorText = await response.text();
                console.error('Ошибка сервера:', errorText);
                toast.error(`Ошибка: ${response.status} ${response.statusText}`);
            }
        } catch (error) {
            console.error('Ошибка при отправке:', error);
            toast.error("Ошибка сети. Проверьте подключение.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        sendMessage(e);
    };

    return (
        <div className="container py-4">
            <h1 className="text-center mb-4">Чат</h1>

            <div className="row">
                <div className="col-md-8 mx-auto">
                    <div className="card mb-4">
                        <div className="card-header bg-primary text-white">
                            <h5 className="mb-0">Сообщения</h5>
                        </div>
                        <div
                            className="card-body"
                            style={{
                                maxHeight: '400px',
                                overflowY: 'auto',
                                minHeight: '200px'
                            }}
                        >
                            {messages.length === 0 ? (
                                <div className="text-center text-muted">
                                    Сообщений пока нет. Будьте первым!
                                </div>
                            ) : (
                                messages.map((msg) => (
                                    <IncomingMessage
                                        key={msg._id}
                                        author={msg.author}
                                        message={msg.message}
                                    />
                                ))
                            )}
                        </div>
                        <div className="card-footer text-muted">
                            Всего сообщений: {messages.length}
                        </div>
                    </div>

                    <div className="card">
                        <div className="card-header bg-light">
                            <h5 className="mb-0">Новое сообщение</h5>
                        </div>
                        <div className="card-body">
                            <form onSubmit={handleSubmit}>
                                <div className="mb-3">
                                    <label htmlFor="author" className="form-label">
                                        Ваше имя:
                                    </label>
                                    <input
                                        type="text"
                                        id="author"
                                        className="form-control"
                                        placeholder="Введите ваше имя"
                                        value={author}
                                        onChange={(e) => setAuthor(e.target.value)}
                                        disabled={isLoading}
                                        required
                                    />
                                </div>

                                <div className="mb-3">
                                    <label htmlFor="message" className="form-label">
                                        Сообщение:
                                    </label>
                                    <textarea
                                        id="message"
                                        className="form-control"
                                        placeholder="Введите текст сообщения"
                                        value={text}
                                        onChange={(e) => setText(e.target.value)}
                                        disabled={isLoading}
                                        rows={3}
                                        required
                                    />
                                </div>
                                <button
                                    type="submit"
                                    className="btn btn-primary w-100"
                                    disabled={isLoading || !author.trim() || !text.trim()}
                                >
                                    {isLoading ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                            Отправка...
                                        </>
                                    ) : (
                                        'Отправить сообщение'
                                    )}
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>

            <ToastContainer
                position="top-right"
                autoClose={3000}
                hideProgressBar={false}
                newestOnTop={false}
                closeOnClick
                rtl={false}
                pauseOnFocusLoss
                draggable
                pauseOnHover
            />
        </div>
    );
};

export default App;