import { useState, useRef, ChangeEvent, KeyboardEvent } from "react";
import { Paper, styled, InputBase, Chip, IconButton, CircularProgress, Box } from "@mui/material";
import SearchIcon from '@mui/icons-material/Search';
import { User } from "../../../services/Dtos/User";
import likeService from "../../../services/LikeService";
import postService from "../../../services/PostService";
import userService from "../../../services/UserService";
import { PostSearchServiceProps } from "./PostSearchServiceProps";

// Styled component for the search paper
const StyledPaper = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(1),
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: theme.spacing(1),
  border: `1px solid ${theme.palette.divider}`,
  '&:focus-within': {
    borderColor: theme.palette.primary.main,
  }
}));

// PostSearchService component
const PostSearchService = ({ onSearchResults, onLoadingChange, fetchComments, isLoading }: PostSearchServiceProps) => {
  // State for the input value
  const [inputValue, setInputValue] = useState<string>('');
  // State for the hashtags
  const [hashtags, setHashtags] = useState<string[]>([]);
  // State for the search text
  const [searchText, setSearchText] = useState<string>('');
  // Ref for the input element
  const inputRef = useRef<HTMLInputElement>(null);

  // Function to process the input value and extract hashtags and text
  const processInput = (value: string) => {
    const hashtagRegex = /#(\w+)/g;
    const matches = Array.from(value.matchAll(hashtagRegex));
    const tags = matches.map(m => m[0]);
    let text = value;
    tags.forEach(tag => text = text.replace(tag, ' '));
    text = text.trim();
    setHashtags(tags);
    setSearchText(text);
  };

  // Handler for input change
  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
    processInput(e.target.value);
  };

  // Handler for key press (Enter key to trigger search)
  const handleKeyPress = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') handleSearch();
  };

  // Handler for search action
  const handleSearch = async () => {
    onLoadingChange(true);
    try {
      const tagStr = hashtags.map(t => t.replace('#', '')).join(' ');
      const resp = await postService.searchPost(searchText, tagStr);
      const sorted = [...resp].sort((a, b) => new Date(b.publishedDate).getTime() - new Date(a.publishedDate).getTime());
      
      const ids = Array.from(new Set(sorted.map(p => p.author.userId)));
      const users = await Promise.all(ids.map(id => userService.getUserInfo(id)));
      const authMap: Record<string, string> = {};
      users.forEach((u: User) => authMap[u.userId] = u.pseudo);
      
      const lResp = await Promise.all(sorted.map(p => likeService.countLikesByPostId(p.postId)));
      const lMap: Record<string, number> = {};
      sorted.forEach((p, i) => lMap[p.postId] = lResp[i] || 0);
      
      onSearchResults(sorted, authMap, lMap);
      await fetchComments();
    } catch (e) {
      console.error('Erreur recherche', e);
    } finally {
      onLoadingChange(false);
    }
  };

  // Handler to remove a hashtag
  const handleRemoveHashtag = (tagToRemove: string) => {
    const newValue = inputValue.replace(tagToRemove, '').trim();
    setInputValue(newValue);
    processInput(newValue);
  };

  return (
    <StyledPaper elevation={1} onClick={() => inputRef.current?.focus()}>
      {hashtags.map((tag, i) => (
        <Chip 
          key={i} 
          label={tag} 
          size="small" 
          onDelete={() => handleRemoveHashtag(tag)} 
        />
      ))}
      <Box sx={{ display: 'flex', alignItems: 'center', flexGrow: 1 }}>
        <InputBase 
          inputRef={inputRef} 
          value={inputValue} 
          onChange={handleInputChange} 
          onKeyPress={handleKeyPress} 
          placeholder="Rechercher (#hashtag)" 
          fullWidth 
        />
        <IconButton 
          onClick={handleSearch} 
          disabled={isLoading}
        >
          {isLoading ? <CircularProgress size={24}/> : <SearchIcon/>}
        </IconButton>
      </Box>
    </StyledPaper>
  );
};

export default PostSearchService;