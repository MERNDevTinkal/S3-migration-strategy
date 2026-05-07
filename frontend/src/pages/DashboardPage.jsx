import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  clearPostError,
  clearSelectedPost,
  closePostList,
  createPost,
  fetchPostById,
  fetchPosts,
  updatePost
} from "../store/slices/postSlice";
import { loadProfile, logoutUser } from "../store/slices/authSlice";

const SERVER_URL = (import.meta.env.VITE_SERVER_URL || "http://localhost:5000").replace(/\/$/, "");
const getAttachmentUrl = (file) => {
  if (file?.s3Url) {
    return file.s3Url;
  }

  if (file?.path?.startsWith("http")) {
    return file.path;
  }

  return `${SERVER_URL}${file?.path || ""}`;
};

const publicMedia = {
  images: [
    "/image/clay-banks-YZZgAMftFuQ-unsplash.jpg",
    "/image/microsoft-copilot-QvVI6vAqtg8-unsplash.jpg",
    "/image/nir-himi-tB5BfOrQsAQ-unsplash.jpg"
  ],
  audio: [
    "/audio/fassounds-escape-your-love-upbeat-fashion-pop-dance-412230.mp3",
    "/audio/mixkit-beautiful-dream-493.mp3",
    "/audio/mixkit-sun-and-his-daughter-580.mp3"
  ],
  videos: [
    "/viedo/348116_medium.mp4",
    "/viedo/mixkit-going-down-a-curved-highway-through-a-mountain-range-41576-hd-ready.mp4",
    "/viedo/mixkit-waterfall-in-forest-2213-hd-ready.mp4"
  ]
};

const DashboardPage = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { items, selectedPost, listVisible, loading, error } = useSelector((state) => state.posts);

  const [title, setTitle] = useState("");
  const [about, setAbout] = useState("");
  const [attachments, setAttachments] = useState([]);

  const selectedId = useMemo(() => selectedPost?._id || null, [selectedPost]);
  const imagePreviews = useMemo(
    () =>
      attachments
        .filter((file) => file.type?.startsWith("image/"))
        .map((file) => ({ name: file.name, url: URL.createObjectURL(file) })),
    [attachments]
  );

  useEffect(() => {
    if (!user) {
      dispatch(loadProfile());
    }
  }, [dispatch, user]);

  useEffect(() => {
    if (selectedPost) {
      setTitle(selectedPost.title || "");
      setAbout(selectedPost.about || "");
      setAttachments([]);
    }
  }, [selectedPost]);

  useEffect(() => {
    return () => {
      imagePreviews.forEach((item) => URL.revokeObjectURL(item.url));
    };
  }, [imagePreviews]);

  const resetForm = () => {
    setTitle("");
    setAbout("");
    setAttachments([]);
    dispatch(clearSelectedPost());
  };

  const makeFormData = () => {
    const formData = new FormData();
    formData.append("title", title);
    formData.append("about", about);
    attachments.forEach((file) => {
      formData.append("attachments", file);
    });
    return formData;
  };

  const handleCreateOrUpdate = async (event) => {
    event.preventDefault();

    if (error) {
      dispatch(clearPostError());
    }

    if (!title.trim() || !about.trim()) {
      return;
    }

    let result;

    if (selectedId) {
      result = await dispatch(updatePost({ id: selectedId, formData: makeFormData() }));
    } else {
      result = await dispatch(createPost(makeFormData()));
    }

    if (!result.error) {
      resetForm();
      if (listVisible) {
        dispatch(fetchPosts());
      }
    }
  };

  const handleFetchList = () => {
    dispatch(fetchPosts());
  };

  const handleCardClick = (id) => {
    dispatch(fetchPostById(id));
  };

  const handleCloseList = () => {
    dispatch(closePostList());
  };

  const handleLogout = async () => {
    await dispatch(logoutUser());
  };

  return (
    <div className="dashboard-wrap">
      <div className="card top-card">
        <div>
          <h1>MERN Auth + Posts</h1>
          <p>
            Welcome, <strong>{user?.name || "User"}</strong> ({user?.email || "-"})
          </p>
        </div>
        <button onClick={handleLogout}>Logout</button>
      </div>

      <div className="card">
        <h2>My Profile Details</h2>
        <p>Name: {user?.name || "-"}</p>
        <p>Email: {user?.email || "-"}</p>
      </div>

      <div className="card">
        <h2>{selectedId ? "Edit Post" : "Create Post"}</h2>
        <form className="form-grid" onSubmit={handleCreateOrUpdate}>
          <label>
            Title
            <input
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              required
            />
          </label>
          <label>
            About Post
            <textarea
              rows={5}
              value={about}
              onChange={(event) => setAbout(event.target.value)}
              required
            />
          </label>
          <label>
            Attachments (image, video, audio, pdf, doc, txt, zip) - max 5 MB each
            <input
              type="file"
              multiple
              onChange={(event) => setAttachments(Array.from(event.target.files || []))}
            />
          </label>
          {attachments.length > 0 && (
            <div className="file-list">
              {attachments.map((file) => (
                <p key={`${file.name}-${file.size}`}>
                  - {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
                </p>
              ))}
            </div>
          )}
          {imagePreviews.length > 0 && (
            <div className="image-preview-grid">
              {imagePreviews.map((item) => (
                <img key={item.url} src={item.url} alt={item.name} className="preview-image" />
              ))}
            </div>
          )}
          {error && <p className="error">{error}</p>}
          <div className="row">
            <button type="submit" disabled={loading}>
              {loading ? "Saving..." : selectedId ? "Update Post" : "Create Post"}
            </button>
            {selectedId && (
              <button type="button" className="secondary" onClick={resetForm}>
                Cancel Edit
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="card">
        <h2>Public Media Categories</h2>

        <h3>Images</h3>
        <div className="media-grid">
          {publicMedia.images.map((src) => (
            <div key={src} className="media-box">
              <img src={src} alt="Public media" className="media-image" />
            </div>
          ))}
        </div>

        <h3>Audio</h3>
        <div className="media-grid">
          {publicMedia.audio.map((src) => (
            <div key={src} className="media-box">
              <audio controls className="media-audio">
                <source src={src} type="audio/mpeg" />
                Your browser does not support audio.
              </audio>
            </div>
          ))}
        </div>

        <h3>Videos</h3>
        <div className="media-grid">
          {publicMedia.videos.map((src) => (
            <div key={src} className="media-box">
              <video controls className="media-video">
                <source src={src} type="video/mp4" />
                Your browser does not support video.
              </video>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="row">
          <button onClick={handleFetchList}>Fetch List</button>
          <button className="secondary" onClick={handleCloseList}>
            Close List
          </button>
        </div>
        {listVisible && (
          <div className="cards-grid">
            {items.length === 0 && <p>No posts found.</p>}
            {items.map((post) => (
              <article
                className={`post-card ${selectedId === post._id ? "active" : ""}`}
                key={post._id}
                onClick={() => handleCardClick(post._id)}
              >
                <h3>{post.title}</h3>
                <p>{post.about}</p>
                {Array.isArray(post.attachments) && post.attachments.length > 0 && (
                  <div className="file-links">
                    {post.attachments.map((file, index) => (
                      <div key={`${post._id}-${file.fileName || index}`}>
                        {file.mimeType?.startsWith("image/") && (
                          <img
                            src={getAttachmentUrl(file)}
                            alt={file.originalName || "Attachment image"}
                            className="card-image"
                          />
                        )}
                        <a
                          href={getAttachmentUrl(file)}
                          target="_blank"
                          rel="noreferrer"
                          onClick={(event) => event.stopPropagation()}
                        >
                          {file.originalName || `Attachment ${index + 1}`}
                        </a>
                      </div>
                    ))}
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;
