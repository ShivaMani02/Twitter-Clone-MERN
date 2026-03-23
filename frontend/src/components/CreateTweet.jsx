import { useState, useContext, useRef } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Image as ImageIcon, X } from 'lucide-react';
import { toast } from 'react-hot-toast';
import axios from 'axios';

const CreateTweet = ({ onTweetCreated }) => {
  const { user } = useContext(AuthContext);
  const [text, setText] = useState('');
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState('');
  const [loading, setLoading] = useState(false);
  const fileRef = useRef(null);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      setPreview(URL.createObjectURL(file));
      e.target.value = ''; // Reset input so same file can trigger change
    }
  };

  const removeImage = () => {
    setImage(null);
    setPreview('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text && !image) return toast.error('Tweet cannot be empty!');

    setLoading(true);
    const formData = new FormData();
    if (text) formData.append('text', text);
    if (image) formData.append('image', image);

    try {
      const res = await axios.post('/api/tweets', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setText('');
      removeImage();
      toast.success('Tweet posted!');
      if (onTweetCreated) {
        onTweetCreated(res.data);
      }
    } catch (err) {
      toast.error('Failed to post tweet.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="border-b border-gray-800 p-4 w-full flex gap-4">
      <div>
        <img
          src={user?.avatar || `https://ui-avatars.com/api/?name=${user?.name}&background=random`}
          alt="avatar"
          className="w-10 h-10 rounded-full object-cover"
        />
      </div>
      <div className="flex flex-col w-full">
        <textarea
          className="bg-transparent border-none text-xl resize-none outline-none placeholder-gray-500 mt-2 mb-2 w-full min-h-[50px] overflow-hidden"
          placeholder="What is happening?!"
          maxLength={280}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            e.target.style.height = 'auto';
            e.target.style.height = e.target.scrollHeight + 'px';
          }}
        />

        {preview && (
          <div className="relative mt-2 mb-4">
            <button
              className="absolute top-2 left-2 bg-gray-900/80 p-2 rounded-full hover:bg-gray-800 transition-colors"
              onClick={removeImage}
            >
              <X className="w-5 h-5 text-white" />
            </button>
            <img src={preview} alt="upload preview" className="rounded-2xl max-h-80 object-cover w-full" />
          </div>
        )}

        <div className="flex justify-between items-center mt-2 border-t border-gray-800 pt-3">
          <div className="flex gap-2 text-twitter-blue">
            <button className="p-2 rounded-full hover:bg-twitter-blue/10 transition-colors" onClick={() => fileRef.current?.click()}>
              <ImageIcon className="w-5 h-5" />
            </button>
            <input type="file" hidden ref={fileRef} accept="image/*" onChange={handleImageChange} />
          </div>

          <button
            onClick={handleSubmit}
            disabled={loading || (!text && !image)}
            className="bg-twitter-blue text-white font-bold py-1.5 px-4 rounded-full disabled:opacity-50 hover:bg-twitter-textHover transition-colors"
          >
            {loading ? 'Posting...' : 'Post'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreateTweet;
