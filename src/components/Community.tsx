import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Users, MessageCircle, Heart, Plus, Send, Clock, ThumbsUp, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

interface CommunityPost {
  id: string;
  user_id: string;
  author_name: string;
  title: string;
  content: string;
  category: string;
  created_at: string;
  likes_count: number;
  replies_count: number;
  isLiked?: boolean;
}

interface CommunityComment {
  id: string;
  post_id: string;
  user_id: string;
  author_name: string;
  content: string;
  created_at: string;
  likes_count: number;
  isLiked?: boolean;
}

const Community = () => {
  const { user } = useAuth();
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [comments, setComments] = useState<CommunityComment[]>([]);
  const [selectedPost, setSelectedPost] = useState<CommunityPost | null>(null);
  const [newPostTitle, setNewPostTitle] = useState("");
  const [newPostContent, setNewPostContent] = useState("");
  const [newPostCategory, setNewPostCategory] = useState("general");
  const [replyContent, setReplyContent] = useState("");
  const [activeTab, setActiveTab] = useState("posts");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchPosts();
  }, []);

  useEffect(() => {
    if (selectedPost) {
      fetchComments(selectedPost.id);
    }
  }, [selectedPost]);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      const { data: postsData, error } = await supabase
        .from('community_posts')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Check which posts the current user has liked
      let postsWithLikes = postsData || [];
      if (user) {
        const { data: likesData } = await supabase
          .from('community_post_likes')
          .select('post_id')
          .eq('user_id', user.id);

        const likedPostIds = new Set(likesData?.map(like => like.post_id) || []);
        postsWithLikes = postsData?.map(post => ({
          ...post,
          isLiked: likedPostIds.has(post.id)
        })) || [];
      }

      setPosts(postsWithLikes);
    } catch (error) {
      console.error('Error fetching posts:', error);
      toast({
        title: "Error",
        description: "Failed to load community posts",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchComments = async (postId: string) => {
    try {
      const { data: commentsData, error } = await supabase
        .from('community_comments')
        .select('*')
        .eq('post_id', postId)
        .order('created_at', { ascending: true });

      if (error) throw error;

      // Check which comments the current user has liked
      let commentsWithLikes = commentsData || [];
      if (user) {
        const { data: likesData } = await supabase
          .from('community_comment_likes')
          .select('comment_id')
          .eq('user_id', user.id);

        const likedCommentIds = new Set(likesData?.map(like => like.comment_id) || []);
        commentsWithLikes = commentsData?.map(comment => ({
          ...comment,
          isLiked: likedCommentIds.has(comment.id)
        })) || [];
      }

      setComments(commentsWithLikes);
    } catch (error) {
      console.error('Error fetching comments:', error);
      toast({
        title: "Error",
        description: "Failed to load comments",
        variant: "destructive"
      });
    }
  };

  const createPost = async () => {
    if (!user) {
      toast({
        title: "Authentication required",
        description: "Please sign in to create a post",
        variant: "destructive"
      });
      return;
    }

    if (!newPostTitle.trim() || !newPostContent.trim()) {
      toast({
        title: "Missing information",
        description: "Please fill in both title and content",
        variant: "destructive"
      });
      return;
    }

    try {
      setSubmitting(true);
      const { error } = await supabase
        .from('community_posts')
        .insert({
          user_id: user.id,
          author_name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'Anonymous',
          title: newPostTitle.trim(),
          content: newPostContent.trim(),
          category: newPostCategory
        });

      if (error) throw error;

      toast({
        title: "Success",
        description: "Your post has been created!",
      });

      setNewPostTitle("");
      setNewPostContent("");
      setNewPostCategory("general");
      setActiveTab("posts");
      fetchPosts();
    } catch (error: any) {
      console.error('Error creating post:', error);
      toast({
        title: "Error",
        description: error?.message || "Failed to create post. Please check if database tables are set up.",
        variant: "destructive"
      });
    } finally {
      setSubmitting(false);
    }
  };

  const createComment = async () => {
    if (!user || !selectedPost) {
      toast({
        title: "Authentication required",
        description: "Please sign in to comment",
        variant: "destructive"
      });
      return;
    }

    if (!replyContent.trim()) {
      toast({
        title: "Missing content",
        description: "Please enter a comment",
        variant: "destructive"
      });
      return;
    }

    try {
      setSubmitting(true);
      const { error } = await supabase
        .from('community_comments')
        .insert({
          post_id: selectedPost.id,
          user_id: user.id,
          author_name: user.user_metadata?.full_name || user.email?.split('@')[0] || 'Anonymous',
          content: replyContent.trim()
        });

      if (error) throw error;

      toast({
        title: "Success",
        description: "Your comment has been added!",
      });

      setReplyContent("");
      fetchComments(selectedPost.id);
      fetchPosts(); // Refresh to update reply count
    } catch (error) {
      console.error('Error creating comment:', error);
      toast({
        title: "Error",
        description: "Failed to add comment",
        variant: "destructive"
      });
    } finally {
      setSubmitting(false);
    }
  };

  const togglePostLike = async (postId: string) => {
    if (!user) {
      toast({
        title: "Authentication required",
        description: "Please sign in to like posts",
        variant: "destructive"
      });
      return;
    }

    try {
      const post = posts.find(p => p.id === postId);
      if (!post) return;

      if (post.isLiked) {
        // Remove like
        const { error } = await supabase
          .from('community_post_likes')
          .delete()
          .eq('post_id', postId)
          .eq('user_id', user.id);

        if (error) throw error;
      } else {
        // Add like
        const { error } = await supabase
          .from('community_post_likes')
          .insert({
            post_id: postId,
            user_id: user.id
          });

        if (error) throw error;
      }

      // Update local state
      setPosts(posts.map(p =>
        p.id === postId
          ? {
            ...p,
            isLiked: !p.isLiked,
            likes_count: p.isLiked ? p.likes_count - 1 : p.likes_count + 1
          }
          : p
      ));

    } catch (error) {
      console.error('Error toggling like:', error);
      toast({
        title: "Error",
        description: "Failed to update like",
        variant: "destructive"
      });
    }
  };

  const toggleCommentLike = async (commentId: string) => {
    if (!user) {
      toast({
        title: "Authentication required",
        description: "Please sign in to like comments",
        variant: "destructive"
      });
      return;
    }

    try {
      const comment = comments.find(c => c.id === commentId);
      if (!comment) return;

      if (comment.isLiked) {
        // Remove like
        const { error } = await supabase
          .from('community_comment_likes')
          .delete()
          .eq('comment_id', commentId)
          .eq('user_id', user.id);

        if (error) throw error;
      } else {
        // Add like
        const { error } = await supabase
          .from('community_comment_likes')
          .insert({
            comment_id: commentId,
            user_id: user.id
          });

        if (error) throw error;
      }

      // Update local state
      setComments(comments.map(c =>
        c.id === commentId
          ? {
            ...c,
            isLiked: !c.isLiked,
            likes_count: c.isLiked ? c.likes_count - 1 : c.likes_count + 1
          }
          : c
      ));

    } catch (error) {
      console.error('Error toggling comment like:', error);
      toast({
        title: "Error",
        description: "Failed to update like",
        variant: "destructive"
      });
    }
  };

  const getCategoryInfo = (category: string) => {
    const categories = {
      general: { name: "General", color: "bg-blue-500" },
      depression: { name: "Depression", color: "bg-blue-500" },
      anxiety: { name: "Anxiety", color: "bg-green-500" },
      stress: { name: "Stress", color: "bg-orange-500" },
      progress: { name: "Progress", color: "bg-pink-500" }
    };
    return categories[category as keyof typeof categories] || categories.general;
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) return "Just now";
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    return `${Math.floor(diffInSeconds / 86400)}d ago`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 mx-auto text-primary animate-spin mb-4" />
          <p className="text-muted-foreground">Loading community posts...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 bg-gradient-to-br from-blue-100 via-white to-pink-100">
      <div className="container mx-auto px-6 py-8 max-w-4xl">
        {/* Header with gradient background matching the image */}
        <div className="bg-gradient-to-r from-purple-400 to-blue-500 text-white rounded-b-3xl mb-6">
          <div className="px-6 py-6">
            <div className="flex items-center justify-center space-x-3">
              <Users className="w-6 h-6" />
              <div className="text-center">
                <h1 className="text-xl font-bold">Community Support</h1>
                <p className="text-purple-100 text-sm opacity-90"></p>
              </div>
            </div>
          </div>
        </div>
        {selectedPost ? (
          // Post Detail View
          <div>
            <Button
              variant="outline"
              onClick={() => setSelectedPost(null)}
              className="mb-6"
            >
              ← Back to Community
            </Button>

            <Card className="border-0 shadow-sm mb-6">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center space-x-3">
                      <Avatar className="w-10 h-10">
                        <AvatarFallback className="bg-gray-200 text-gray-700 font-semibold">
                          {selectedPost.author_name.charAt(0)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-semibold text-gray-900">{selectedPost.author_name}</p>
                        <p className="text-sm text-gray-500 flex items-center">
                          <Clock className="w-3 h-3 mr-1" />
                          {formatTimeAgo(selectedPost.created_at)}
                        </p>
                      </div>
                    </div>
                    <Badge className={`${getCategoryInfo(selectedPost.category).color} text-white text-sm`}>
                      {getCategoryInfo(selectedPost.category).name}
                    </Badge>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => togglePostLike(selectedPost.id)}
                    className={selectedPost.isLiked ? "text-red-500" : "text-gray-500"}
                  >
                    <Heart className={`w-4 h-4 mr-1 ${selectedPost.isLiked ? "fill-current" : ""}`} />
                    {selectedPost.likes_count}
                  </Button>
                </div>
                <CardTitle className="text-xl mt-4">{selectedPost.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                  {selectedPost.content}
                </p>
              </CardContent>
            </Card>

            {/* Comments Section */}
            <Card className="border-0 shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center">
                  <MessageCircle className="w-5 h-5 mr-2" />
                  Comments ({comments.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Add Comment */}
                {user && (
                  <div className="space-y-4 p-4 bg-gray-50 rounded-lg">
                    <Textarea
                      placeholder="Share your thoughts or offer support..."
                      value={replyContent}
                      onChange={(e) => setReplyContent(e.target.value)}
                      className="min-h-[100px]"
                    />
                    <Button
                      onClick={createComment}
                      disabled={submitting || !replyContent.trim()}
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Posting...
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4 mr-2" />
                          Post Comment
                        </>
                      )}
                    </Button>
                  </div>
                )}

                {/* Comments List */}
                <div className="space-y-4">
                  {comments.map((comment) => (
                    <div key={comment.id} className="border-l-2 border-blue-200 pl-4 py-2">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          <Avatar className="w-8 h-8">
                            <AvatarFallback className="text-xs bg-gray-200 text-gray-700">
                              {comment.author_name.charAt(0)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium text-sm text-gray-900">{comment.author_name}</p>
                            <p className="text-xs text-gray-500">
                              {formatTimeAgo(comment.created_at)}
                            </p>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleCommentLike(comment.id)}
                          className={`text-xs ${comment.isLiked ? "text-red-500" : "text-gray-500"}`}
                        >
                          <Heart className={`w-3 h-3 mr-1 ${comment.isLiked ? "fill-current" : ""}`} />
                          {comment.likes_count}
                        </Button>
                      </div>
                      <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                        {comment.content}
                      </p>
                    </div>
                  ))}

                  {comments.length === 0 && (
                    <div className="text-center py-8 text-gray-500">
                      <MessageCircle className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>No comments yet. Be the first to share your thoughts!</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        ) : (
          // Community Posts View
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-2 bg-gray-100">
              <TabsTrigger value="posts" className="data-[state=active]:bg-white">
                Community Posts
              </TabsTrigger>
              <TabsTrigger value="create" className="data-[state=active]:bg-white">
                Create Post
              </TabsTrigger>
            </TabsList>

            <TabsContent value="posts" className="mt-6">
              <div className="space-y-6">
                {posts.map((post) => (
                  <Card
                    key={post.id}
                    className="border-0 shadow-sm hover:shadow-md transition-shadow cursor-pointer bg-white"
                    onClick={() => setSelectedPost(post)}
                  >
                    <CardContent className="p-6">
                      {/* Post Header */}
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center space-x-3">
                          <Avatar className="w-10 h-10">
                            <AvatarFallback className="bg-gray-200 text-gray-700 font-semibold">
                              {post.author_name.charAt(0)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-semibold text-gray-900">{post.author_name}</p>
                            <p className="text-sm text-gray-500 flex items-center">
                              <Clock className="w-3 h-3 mr-1" />
                              {formatTimeAgo(post.created_at)}
                            </p>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            togglePostLike(post.id);
                          }}
                          className={post.isLiked ? "text-red-500" : "text-gray-500"}
                        >
                          <Heart className={`w-4 h-4 mr-1 ${post.isLiked ? "fill-current" : ""}`} />
                          <span className="text-sm font-medium">{post.likes_count}</span>
                        </Button>
                      </div>

                      {/* Category Badge */}
                      <div className="mb-3">
                        <Badge className={`${getCategoryInfo(post.category).color} text-white text-sm`}>
                          {getCategoryInfo(post.category).name}
                        </Badge>
                      </div>

                      {/* Post Title */}
                      <h3 className="text-lg font-semibold text-gray-900 mb-3">
                        {post.title}
                      </h3>

                      {/* Post Content */}
                      <p className="text-gray-700 leading-relaxed mb-4 line-clamp-3">
                        {post.content}
                      </p>

                      {/* Post Footer */}
                      <div className="flex items-center text-sm text-gray-500">
                        <MessageCircle className="w-4 h-4 mr-1" />
                        <span>{post.replies_count} replies</span>
                      </div>
                    </CardContent>
                  </Card>
                ))}

                {posts.length === 0 && (
                  <div className="text-center py-12">
                    <Users className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                    <h3 className="text-lg font-semibold mb-2 text-gray-900">No posts yet</h3>
                    <p className="text-gray-500 mb-4">
                      Be the first to share with the community!
                    </p>
                    <Button onClick={() => setActiveTab("create")}>
                      Create First Post
                    </Button>
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="create" className="mt-6">
              <Card className="border-0 shadow-sm">
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Plus className="w-5 h-5 mr-2" />
                    Share with the Community
                  </CardTitle>
                  <CardDescription>
                    Your story might be exactly what someone else needs to hear today
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Category</label>
                    <select
                      value={newPostCategory}
                      onChange={(e) => setNewPostCategory(e.target.value)}
                      className="w-full p-2 border rounded-md bg-background"
                    >
                      <option value="general">General Support</option>
                      <option value="depression">Depression</option>
                      <option value="anxiety">Anxiety</option>
                      <option value="stress">Stress Management</option>
                      <option value="progress">Progress Updates</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Title</label>
                    <Input
                      placeholder="Give your post a meaningful title..."
                      value={newPostTitle}
                      onChange={(e) => setNewPostTitle(e.target.value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Your Story</label>
                    <Textarea
                      placeholder="Share your experience, ask for advice, or offer support to others..."
                      value={newPostContent}
                      onChange={(e) => setNewPostContent(e.target.value)}
                      className="min-h-[150px]"
                    />
                  </div>

                  <div className="flex space-x-4">
                    <Button
                      onClick={createPost}
                      disabled={submitting || !newPostTitle.trim() || !newPostContent.trim() || !user}
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                          Posting...
                        </>
                      ) : (
                        <>
                          <Send className="w-4 w-4 mr-2" />
                          Share Post
                        </>
                      )}
                    </Button>

                    {!user && (
                      <p className="text-sm text-muted-foreground flex items-center">
                        Please sign in to create posts
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        )}
      </div>
    </div>
  );
};

export default Community;