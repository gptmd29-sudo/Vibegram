import { useState } from 'react'
import profileImage from '../images/profile.png'
import './App.css'

const stories = [
  { name: 'your_story', image: profileImage, own: true },
  { name: 'mina.park', image: 'https://i.pravatar.cc/96?img=47' },
  { name: 'studio_07', image: 'https://i.pravatar.cc/96?img=12' },
  { name: 'doyouknow', image: 'https://i.pravatar.cc/96?img=32' },
  { name: 'sundayclub', image: 'https://i.pravatar.cc/96?img=5' },
  { name: 'june.archive', image: 'https://i.pravatar.cc/96?img=20' },
]

const posts = [
  { id: 1, user: 'sundayclub', location: 'Seongsu-dong, Seoul', avatar: 'https://i.pravatar.cc/96?img=5', image: 'https://picsum.photos/seed/sundayclub/900/1125', likes: 284, caption: 'A little slower, a little sunnier ☀️', time: '2 HOURS AGO' },
  { id: 2, user: 'studio_07', location: 'Jeju Island', avatar: 'https://i.pravatar.cc/96?img=12', image: 'https://picsum.photos/seed/studio07/900/1125', likes: 162, caption: 'Found a new kind of blue.', time: '5 HOURS AGO' },
  { id: 3, user: 'mina.park', location: 'Hannam, Seoul', avatar: 'https://i.pravatar.cc/96?img=47', image: 'https://picsum.photos/seed/minapark/900/1125', likes: 93, caption: 'Details from this week.', time: 'YESTERDAY' },
]

function App() {
  const [liked, setLiked] = useState([])
  const [saved, setSaved] = useState([])
  const [following, setFollowing] = useState([])
  const toggleItem = (items, setItems, id) => setItems(items.includes(id) ? items.filter((item) => item !== id) : [...items, id])

  return (
    <div className="app-shell">
      <aside className="sidebar"><div className="brand">insta<span>gram</span></div><nav><button className="nav-item active"><span>⌂</span>Home</button><button className="nav-item"><span>⌕</span>Search</button><button className="nav-item"><span>♢</span>Explore</button><button className="nav-item"><span>♡</span>Notifications</button><button className="nav-item"><span>✉</span>Messages</button><button className="nav-item"><span>⊞</span>Create</button><button className="nav-item profile-link"><img src={profileImage} alt="Your profile" />Profile</button></nav><button className="more-button"><span>☰</span>More</button></aside>
      <main className="feed-column"><header className="mobile-header"><div className="brand">insta<span>gram</span></div><button aria-label="Messages">✉</button></header><section className="stories" aria-label="Stories">{stories.map((story) => <button className="story" key={story.name}><span className={`story-ring ${story.own ? 'own' : ''}`}><img src={story.image} alt="" /></span><span>{story.name}</span></button>)}</section><div className="posts">{posts.map((post) => { const isLiked = liked.includes(post.id); const isSaved = saved.includes(post.id); return <article className="post" key={post.id}><header className="post-header"><img src={post.avatar} alt="" /><div><strong>{post.user}</strong><small>{post.location}</small></div><button className="dots" aria-label="More options">•••</button></header><img className="post-image" src={post.image} alt={`${post.user}'s post`} /><div className="post-actions"><div><button className={isLiked ? 'icon-button liked' : 'icon-button'} onClick={() => toggleItem(liked, setLiked, post.id)} aria-label="Like">{isLiked ? '♥' : '♡'}</button><button className="icon-button" aria-label="Comment">◯</button><button className="icon-button" aria-label="Share">➤</button></div><button className={isSaved ? 'icon-button saved' : 'icon-button'} onClick={() => toggleItem(saved, setSaved, post.id)} aria-label="Save">{isSaved ? '▮' : '⌑'}</button></div><div className="post-copy"><strong>{post.likes + (isLiked ? 1 : 0)} likes</strong><p><b>{post.user}</b> {post.caption}</p><button className="comments">View all 12 comments</button><time>{post.time}</time></div></article> })}</div></main>
      <aside className="right-rail"><div className="account-row"><img src={profileImage} alt="" /><div><strong>your_profile</strong><span>Your Name</span></div><button>Switch</button></div><div className="suggestion-title"><strong>Suggestions for you</strong><button>See All</button></div>{stories.slice(1, 5).map((story) => <div className="suggestion" key={story.name}><img src={story.image} alt="" /><div><strong>{story.name}</strong><span>Suggested for you</span></div><button className={following.includes(story.name) ? 'following' : ''} onClick={() => toggleItem(following, setFollowing, story.name)}>{following.includes(story.name) ? 'Following' : 'Follow'}</button></div>)}<footer>About · Help · Press · API · Jobs · Privacy · Terms<br />Locations · Language · Meta Verified<br /><span>© 2026 INSTAGRAM FROM META</span></footer></aside>
      <nav className="bottom-nav"><button>⌂</button><button>⌕</button><button>⊞</button><button>♡</button><button><img src={profileImage} alt="Profile" /></button></nav>
    </div>
  )
}

export default App
