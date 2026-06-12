import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';

export default function AuthorsList() {
    const { id } = useParams(); 
    const navigate = useNavigate();
    
    const [authors, setAuthors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchAuthors = async () => {
            try {
                setLoading(true);
                const response = await fetch(`http://localhost:8080/api/repositories/${id}/authors`);
                if (!response.ok) throw new Error('Не вдалося завантажити список авторів');
                
                const data = await response.json();
                setAuthors(data.map(item => item.author));
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchAuthors();
    }, [id]);

    return (
        <div className="dashboard-wrapper">
            <div className="dashboard-container">
                
                <div className="header-actions" style={{ position: 'relative', display: 'flex', justifyContent: 'center' }}>
                    <button onClick={() => navigate(-1)} className="sharp-btn outline back-btn" style={{ position: 'absolute', left: 0 }}>
                        ← Назад
                    </button>
                    <h1 className="dashboard-title" style={{ marginBottom: 0 }}>Список Авторів</h1>
                </div>

                {error && <div className="error-box">{error}</div>}

                {loading ? <p style={{ textAlign: 'center' }}>Завантаження списку авторів...</p> : (
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Ім'я автора</th>
                                <th>GitHub Username</th>
                                <th style={{ textAlign: 'center' }}>Створено Issues</th>
                                <th style={{ textAlign: 'center' }}>Профіль</th>
                            </tr>
                        </thead>
                        <tbody>
                            {authors.map((author) => (
                                <tr key={author.id}>
                                    <td>
                                        <Link to={`/repositories/${id}/authors/${author.id}`} className="repo-link" style={{ fontWeight: 'bold' }}>
                                            {author.name || author.login}
                                        </Link>
                                    </td>
                                    <td style={{ fontFamily: 'monospace', color: '#666' }}>@{author.login}</td>
                                    <td style={{ textAlign: 'center', fontSize: '16px', fontWeight: 'bold' }}>
                                        {author.issues_count}
                                    </td>
                                    <td style={{ textAlign: 'center' }}>
                                        <a href={author.profile_url} target="_blank" rel="noopener noreferrer" className="sharp-btn outline" style={{ padding: '6px 12px', fontSize: '12px' }}>
                                            GitHub ↗
                                        </a>
                                    </td>
                                </tr>
                            ))}
                            {authors.length === 0 && (
                                <tr>
                                    <td colSpan="4" style={{ textAlign: 'center', padding: '30px', color: '#777' }}>
                                        Авторів не знайдено
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}