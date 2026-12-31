import { useEffect, useState } from 'react'
import { api } from '../auth/store.js'

export default function Posts({ type, title }) {
  const [posts, setPosts] = useState([])
  useEffect(() => { api('posts').then(setPosts).catch(() => {}) }, [])
  return (
    <div className="project-details au-page-posts">
      <h3>{title}</h3>
      <div className="process-grid">
        {posts.filter((p) => p.type === type).map((p) => (
          <div className="process-card" key={p._id}>
            {p.photo && <img src={p.photo} alt="" style={{ width: '100%', borderRadius: 12 }} />}
            {p.badge && <span>{p.badge}</span>}
            <h4>{p.title}</h4>
            <p style={{ whiteSpace: 'pre-line' }}>{p.text}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
