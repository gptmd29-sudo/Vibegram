import { useEffect, useRef, useState } from 'react'
import { FaArrowLeft, FaBars, FaBookmark, FaCompass, FaEllipsisH, FaHeart, FaHome, FaMoon, FaPaperPlane, FaPlusSquare, FaRegBookmark, FaRegComment, FaRegHeart, FaSearch, FaSun, FaTh, FaTrash, FaUpload, FaEdit } from 'react-icons/fa'
import { FiMessageCircle } from 'react-icons/fi'
import profileImage from '../images/profile.png'
import './App.css'

const PAGE_SIZE = 6
const MAX_POSTS = 30
const storyUsers = [
  ['your_story', profileImage], ['mina.park', 'https://i.pravatar.cc/96?img=47'],
  ['studio_07', 'https://i.pravatar.cc/96?img=12'], ['doyouknow', 'https://i.pravatar.cc/96?img=32'],
  ['sundayclub', 'https://i.pravatar.cc/96?img=5'], ['june.archive', 'https://i.pravatar.cc/96?img=20'],
]
const postUsers = [
  ['sundayclub', 'Seongsu-dong, Seoul', 'https://i.pravatar.cc/96?img=5'],
  ['studio_07', 'Jeju Island', 'https://i.pravatar.cc/96?img=12'],
  ['mina.park', 'Hannam, Seoul', 'https://i.pravatar.cc/96?img=47'],
  ['doyouknow', 'Busan, Korea', 'https://i.pravatar.cc/96?img=32'],
  ['june.archive', 'Itaewon, Seoul', 'https://i.pravatar.cc/96?img=20'],
  ['sundayclub', 'Seongsu-dong, Seoul', 'https://i.pravatar.cc/96?img=5'],
]

const readStorage = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) || fallback } catch { return fallback }
}
const makePosts = (from, to) => Array.from({ length: to - from }, (_, index) => {
  const number = from + index + 1
  const [user, location, avatar] = postUsers[(number - 1) % postUsers.length]
  return { id: number, user, location, avatar, image: `https://picsum.photos/seed/vibe04-${number}/900/1125`, likes: 80 + ((number * 37) % 260), caption: ['A little slower, a little sunnier.', 'Found a new kind of blue.', 'Details from this week.', 'A good day to wander.'][number % 4], time: number < 3 ? `${number + 1} HOURS AGO` : `${number - 2} DAYS AGO` }
})

function ProfileView({ posts, liked, saved, createdPosts, onBack, onEdit, onDelete }) {
  const [tab, setTab] = useState('liked')
  const collections = {
    liked: posts.filter((post) => liked.includes(post.id)),
    saved: posts.filter((post) => saved.includes(post.id)),
    mine: createdPosts,
  }
  const selectedPosts = collections[tab]
  return <section className="profile-page">
    <header className="profile-header"><button className="profile-back" onClick={onBack} aria-label="Back to home"><FaArrowLeft /></button><img src={profileImage} alt="your_profile" /><div className="profile-info"><h1>your_profile</h1><p>Your Name</p><div className="profile-stats"><strong>{createdPosts.length}<span>posts</span></strong><strong>{liked.length}<span>likes</span></strong><strong>{saved.length}<span>saved</span></strong></div></div></header>
    <div className="profile-tabs" role="tablist"><button className={tab === 'liked' ? 'selected' : ''} onClick={() => setTab('liked')}><FaHeart />Liked</button><button className={tab === 'saved' ? 'selected' : ''} onClick={() => setTab('saved')}><FaBookmark />Saved</button><button className={tab === 'mine' ? 'selected' : ''} onClick={() => setTab('mine')}><FaTh />My posts</button></div>
    {selectedPosts.length ? <div className="profile-grid">{selectedPosts.map((post) => <div className="profile-tile" key={post.id}><img src={post.image} alt="" /><span><FaHeart /> {post.likes}</span>{tab === 'mine' && <div className="tile-actions"><button onClick={() => onEdit(post)} aria-label="Edit post"><FaEdit /></button><button onClick={() => onDelete(post.id)} aria-label="Delete post"><FaTrash /></button></div>}</div>)}</div> : <div className="profile-empty"><div><FaTh /></div><h2>{tab === 'liked' ? 'Liked posts' : tab === 'saved' ? 'Saved posts' : 'Your posts'}</h2><p>{tab === 'mine' ? 'Create your first post to see it here.' : `Posts you ${tab === 'liked' ? 'like' : 'save'} will appear here.`}</p></div>}
  </section>
}

function AppFeed() {
  const [visiblePosts, setVisiblePosts] = useState(() => makePosts(0, PAGE_SIZE))
  const [loading, setLoading] = useState(false)
  const [liked, setLiked] = useState(() => readStorage('vibe04-liked', []))
  const [saved, setSaved] = useState(() => readStorage('vibe04-saved', []))
  const [comments, setComments] = useState(() => readStorage('vibe04-comments', {}))
  const [theme, setTheme] = useState(() => localStorage.getItem('vibe04-theme') || 'light')
  const [view, setView] = useState('home')
  const [createdPosts, setCreatedPosts] = useState(() => readStorage('vibe04-created-posts', []))
  const [createOpen, setCreateOpen] = useState(false)
  const [newCaption, setNewCaption] = useState('')
  const [newImage, setNewImage] = useState('')
  const [editingPost, setEditingPost] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [drafts, setDrafts] = useState({})
  const loadMoreRef = useRef(null)
  const hasMore = visiblePosts.length < MAX_POSTS

  useEffect(() => { localStorage.setItem('vibe04-liked', JSON.stringify(liked)) }, [liked])
  useEffect(() => { localStorage.setItem('vibe04-saved', JSON.stringify(saved)) }, [saved])
  useEffect(() => { localStorage.setItem('vibe04-comments', JSON.stringify(comments)) }, [comments])
  useEffect(() => { localStorage.setItem('vibe04-created-posts', JSON.stringify(createdPosts)) }, [createdPosts])
  useEffect(() => {
    localStorage.setItem('vibe04-theme', theme)
    document.documentElement.dataset.theme = theme
  }, [theme])
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && hasMore && !loading) {
        setLoading(true)
        window.setTimeout(() => {
          setVisiblePosts((current) => [...current, ...makePosts(current.length, Math.min(current.length + PAGE_SIZE, MAX_POSTS))])
          setLoading(false)
        }, 650)
      }
    }, { rootMargin: '500px' })
    if (loadMoreRef.current) observer.observe(loadMoreRef.current)
    return () => observer.disconnect()
  }, [hasMore, loading])

  const toggle = (items, setter, id) => setter(items.includes(id) ? items.filter((item) => item !== id) : [...items, id])
  const addComment = (postId) => {
    const text = drafts[postId]?.trim()
    if (!text) return
    setComments((current) => ({ ...current, [postId]: [...(current[postId] || []), { id: Date.now(), text }] }))
    setDrafts((current) => ({ ...current, [postId]: '' }))
  }
  const createPost = (event) => {
    event.preventDefault()
    const caption = newCaption.trim()
    if (!caption && !newImage) return
    const post = { id: editingPost?.id || `created-${Date.now()}`, user: 'your_profile', location: 'Vibegram', avatar: profileImage, image: newImage || editingPost?.image || `https://picsum.photos/seed/created-${Date.now()}/900/1125`, likes: editingPost?.likes || 0, caption, time: editingPost?.time || 'JUST NOW' }
    setCreatedPosts((current) => editingPost ? current.map((item) => item.id === editingPost.id ? post : item) : [post, ...current])
    setNewCaption(''); setNewImage(''); setEditingPost(null)
    setCreateOpen(false)
  }
  const openCreate = (post = null) => { setEditingPost(post); setNewCaption(post?.caption || ''); setNewImage(post?.image || ''); setCreateOpen(true) }
  const handleImageChange = (event) => { const file = event.target.files?.[0]; if (!file) return; const reader = new FileReader(); reader.onload = () => setNewImage(reader.result); reader.readAsDataURL(file) }
  const deletePost = (postId) => { if (!window.confirm('이 게시글을 삭제할까요?')) return; setCreatedPosts((current) => current.filter((post) => post.id !== postId)); setLiked((current) => current.filter((id) => id !== postId)); setSaved((current) => current.filter((id) => id !== postId)) }

  const allPosts = [...createdPosts, ...makePosts(0, MAX_POSTS)]
  const filteredPosts = [...createdPosts, ...visiblePosts].filter((post) => `${post.user} ${post.location} ${post.caption}`.toLowerCase().includes(searchQuery.toLowerCase()))

  return <div className={`app-shell theme-${theme}`}>
    <aside className="sidebar"><div className="brand" aria-label="Vibegram">Vibegram</div><nav><button className="nav-item active" onClick={() => { setView('home'); setSearchQuery('') }}><FaHome />Home</button><button className="nav-item" onClick={() => setView('home')}><FaSearch />Search</button><button className="nav-item"><FaCompass />Explore</button><button className="nav-item"><FaHeart />Notifications</button><button className="nav-item"><FiMessageCircle />Messages</button><button className="nav-item" onClick={() => openCreate()}><FaPlusSquare />Create</button><button className="nav-item profile-link" onClick={() => setView('profile')}><img src={profileImage} alt="Your profile" />Profile</button><button className="nav-item theme-toggle" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}><span className="theme-icon">{theme === 'light' ? <FaMoon /> : <FaSun />}</span>{theme === 'light' ? 'Dark mode' : 'Light mode'}</button></nav><button className="more-button"><FaBars />More</button></aside>
    <main className="feed-column">{view === 'profile' ? <ProfileView posts={allPosts} liked={liked} saved={saved} createdPosts={createdPosts} onBack={() => setView('home')} onEdit={openCreate} onDelete={deletePost} /> : <><header className="mobile-header"><div className="brand" aria-label="Vibegram">Vibegram</div><div className="mobile-actions"><button aria-label="Toggle theme" onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>{theme === 'light' ? <FaMoon /> : <FaSun />}</button><button aria-label="Messages"><FiMessageCircle /></button></div></header><label className="search-bar"><FaSearch /><input aria-label="Search posts" value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder="Search posts, people, places..." />{searchQuery && <button type="button" onClick={() => setSearchQuery('')} aria-label="Clear search">×</button>}</label><section className="stories" aria-label="Stories">{storyUsers.map(([name, image], index) => <button className="story" key={name}><span className={`story-ring ${index === 0 ? 'own' : ''}`}><img src={image} alt="" /></span><span>{name}</span></button>)}</section>
      <div className="posts">{filteredPosts.map((post) => { const isLiked = liked.includes(post.id); const isSaved = saved.includes(post.id); const postComments = comments[post.id] || []; return <article className="post" key={post.id}><header className="post-header"><img src={post.avatar} alt="" /><div><strong>{post.user}</strong><small>{post.location}</small></div><button className="dots" aria-label="More options"><FaEllipsisH /></button></header><img className="post-image" src={post.image} alt={`${post.user}'s post`} /><div className="post-actions"><div><button className={`icon-button ${isLiked ? 'liked' : ''}`} onClick={() => toggle(liked, setLiked, post.id)} aria-label="Like">{isLiked ? <FaHeart /> : <FaRegHeart />}</button><button className="icon-button" aria-label="Comment"><FaRegComment /></button><button className="icon-button" aria-label="Share"><FaPaperPlane /></button></div><button className={`icon-button ${isSaved ? 'saved' : ''}`} onClick={() => toggle(saved, setSaved, post.id)} aria-label="Save">{isSaved ? <FaBookmark /> : <FaRegBookmark />}</button></div><div className="post-copy"><strong>{post.likes + (isLiked ? 1 : 0)} likes</strong><p><b>{post.user}</b> {post.caption}</p>{postComments.map((comment) => <p className="comment" key={comment.id}><b>your_profile</b> {comment.text}</p>)}<form className="comment-form" onSubmit={(event) => { event.preventDefault(); addComment(post.id) }}><input aria-label={`Comment on ${post.user}'s post`} placeholder="댓글 달기..." value={drafts[post.id] || ''} onChange={(event) => setDrafts((current) => ({ ...current, [post.id]: event.target.value }))} /><button type="submit">게시</button></form><time>{post.time}</time></div></article> })}</div>
      <div className="feed-status" ref={loadMoreRef} aria-live="polite">{loading && '로딩 중...'}{!loading && !hasMore && '모든 게시물을 확인했습니다'}</div></>}</main>
    <aside className="right-rail"><div className="account-row"><img src={profileImage} alt="" /><div><strong>your_profile</strong><span>Your Name</span></div><button>Switch</button></div><div className="suggestion-title"><strong>Suggestions for you</strong><button>See All</button></div>{storyUsers.slice(1, 5).map(([name, image]) => <div className="suggestion" key={name}><img src={image} alt="" /><div><strong>{name}</strong><span>Suggested for you</span></div><button>Follow</button></div>)}<footer>About · Help · Press · API · Jobs · Privacy · Terms<br />Locations · Language · Meta Verified<br /><span>© 2026 INSTAGRAM FROM META</span></footer></aside>
    <nav className="bottom-nav"><button aria-label="Home" onClick={() => setView('home')}><FaHome /></button><button aria-label="Search" onClick={() => setView('home')}><FaSearch /></button><button aria-label="Create" onClick={() => openCreate()}><FaPlusSquare /></button><button aria-label="Notifications"><FaRegHeart /></button><button aria-label="Profile" onClick={() => setView('profile')}><img src={profileImage} alt="Profile" /></button></nav>
    {createOpen && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setCreateOpen(false) }}><form className="create-modal" onSubmit={createPost}><button type="button" className="modal-close" onClick={() => setCreateOpen(false)} aria-label="Close">×</button><h2>{editingPost ? 'Edit post' : 'Create a post'}</h2><label className="upload-control"><FaUpload />{newImage ? 'Change image' : 'Upload image'}<input type="file" accept="image/*" onChange={handleImageChange} /></label>{newImage && <img src={newImage} alt="Post preview" />}{!newImage && <div className="image-placeholder">Choose an image to preview</div>}<textarea autoFocus value={newCaption} onChange={(event) => setNewCaption(event.target.value)} placeholder="Write a caption..." /><button className="publish-button" type="submit">{editingPost ? 'Save changes' : 'Publish'}</button></form></div>}
  </div>
}

export default AppFeed
