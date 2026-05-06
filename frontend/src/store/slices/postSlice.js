import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "../../api/client";

export const createPost = createAsyncThunk("posts/create", async (formData, thunkAPI) => {
  try {
    const response = await api.post("/posts", formData, {
      headers: { "Content-Type": "multipart/form-data" }
    });
    return response.data.post;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || "Create post failed");
  }
});

export const fetchPosts = createAsyncThunk("posts/fetchAll", async (_, thunkAPI) => {
  try {
    const response = await api.get("/posts");
    return response.data.posts;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || "Fetch posts failed");
  }
});

export const fetchPostById = createAsyncThunk("posts/fetchById", async (id, thunkAPI) => {
  try {
    const response = await api.get(`/posts/${id}`);
    return response.data.post;
  } catch (error) {
    return thunkAPI.rejectWithValue(error.response?.data?.message || "Fetch post failed");
  }
});

export const updatePost = createAsyncThunk(
  "posts/update",
  async ({ id, formData }, thunkAPI) => {
    try {
      const response = await api.put(`/posts/${id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      return response.data.post;
    } catch (error) {
      return thunkAPI.rejectWithValue(error.response?.data?.message || "Update post failed");
    }
  }
);

const postSlice = createSlice({
  name: "posts",
  initialState: {
    items: [],
    selectedPost: null,
    loading: false,
    error: null,
    listVisible: false
  },
  reducers: {
    clearPostError(state) {
      state.error = null;
    },
    closePostList(state) {
      state.items = [];
      state.listVisible = false;
    },
    clearSelectedPost(state) {
      state.selectedPost = null;
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(createPost.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createPost.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(createPost.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchPosts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPosts.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
        state.listVisible = true;
      })
      .addCase(fetchPosts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchPostById.fulfilled, (state, action) => {
        state.selectedPost = action.payload;
      })
      .addCase(fetchPostById.rejected, (state, action) => {
        state.error = action.payload;
      })
      .addCase(updatePost.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(updatePost.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedPost = action.payload;
      })
      .addCase(updatePost.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  }
});

export const { clearPostError, closePostList, clearSelectedPost } = postSlice.actions;

export default postSlice.reducer;
