import * as React from 'react';
import { TextField, Button, Container, Typography, Box } from '@mui/material';
import { useLocation, useNavigate } from 'react-router-dom';
import { useNotifications } from '@toolpad/core/useNotifications';
import axios from 'axios';
import { useAtom } from 'jotai';
import { base64StringsAtom, clearStoreAtom, handleFileChangeAtom } from '../Tools/base64ConvertImg';
import { ChangeEvent } from 'react';

/**
 * Component for updating the user's profile.
 *
 * This component allows users to update their profile information, including their email, username, password,
 * and avatar. It provides form validation, avatar upload functionality, and integration with the backend API.
 *
 * @returns {JSX.Element} The rendered UpdateProfile component.
 */
export function UpdateProfile() {
    // Atom to store base64-encoded strings of uploaded images
    const [base64Strings] = useAtom(base64StringsAtom);
    // Atom to handle file input changes
    const [, handleFileChange] = useAtom(handleFileChangeAtom);
    // Hook to navigate between routes
    const navigate = useNavigate();
    // Hook to display notifications
    const notifications = useNotifications();
    // Atom to clear the stored image data
    const [, clearStore] = useAtom(clearStoreAtom);

    // React Router hook to get the current location
    const location = useLocation();

    // Clear the image store when the component unmounts or the location changes
    React.useEffect(() => {
        return () => {
            clearStore();
        };
    }, [location, clearStore]);

    // State to store user data
    const [userData, setUserData] = React.useState({
        id: '',
        email: '',
        pseudo: '',
        avatar: '',
        password: '',
        image: '',
    });
    // State to store email validation errors
    const [emailError, setEmailError] = React.useState<string | null>(null);

    /**
     * Fetches the user's ID and profile data from the backend.
     *
     * This function retrieves the user's ID and profile details using the authentication token.
     * If the token is missing or invalid, the user is redirected to the login page.
     */
    React.useEffect(() => {
        const fetchUserIdAndData = async () => {
            const token = localStorage.getItem('authToken');
            if (!token) {
                navigate('/login');
                return;
            }

            try {
                // Fetch the user's ID
                const userIdResponse = await axios.get('http://localhost:8080/user/me', {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });

                const idUser = userIdResponse.data.id;
                setUserData((prevData) => ({ ...prevData, id: idUser }));

                // Fetch the user's profile data
                const userDataResponse = await axios.get(`http://localhost:8080/user/${idUser}`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });

                const { email, pseudo, avatar } = userDataResponse.data;
                setUserData((prevData) => ({
                    ...prevData,
                    email: email || '',
                    pseudo: pseudo || '',
                    avatar: avatar || '',
                }));

            } catch (error) {
                console.error('Error fetching user data:', error);
                navigate('/login');
            }
        };

        fetchUserIdAndData();
    }, [navigate]);

    /**
     * Handles the avatar change by selecting a random predefined image.
     *
     * This function updates the user's avatar with a randomly selected image and displays a success notification.
     */
    const handleChangeAvatar = () => {
        const images = [
            '/images/avatarGenere/_2961.png',
        ];

        const randomImage = images[Math.floor(Math.random() * images.length)];
        setUserData((prevData) => ({ ...prevData, avatar: randomImage }));

        notifications.show('Avatar successfully updated!', {
            severity: 'success',
            autoHideDuration: 3000,
        });
    };

    /**
     * Handles changes to the form fields.
     *
     * This function updates the corresponding field in the user data state and validates the email field.
     *
     * @param {React.ChangeEvent<HTMLInputElement>} event - The change event triggered by the input field.
     */
    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = event.target;
        if (name === 'email') {
            const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailPattern.test(value)) {
                setEmailError('Invalid email address');
            } else {
                setEmailError(null);
            }
        }
        setUserData((prevData) => ({ ...prevData, [name]: value }));
    };

    /**
     * Handles the form submission to update the user's profile.
     *
     * This function validates the form, sends the updated profile data to the backend API,
     * and displays a success or error notification based on the response.
     *
     * @param {React.FormEvent<HTMLFormElement>} event - The form submission event.
     */
    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        const token = localStorage.getItem('authToken');
        if (!token) {
            notifications.show('Authentication token is missing. Please log in again.', {
                severity: 'error',
                autoHideDuration: 3000,
            });
            navigate('/login');
            return;
        }
        if (emailError) {
            notifications.show('Please enter a valid email address.', {
                severity: 'error',
                autoHideDuration: 3000,
            });
            return;
        }
        try {
            const updatedAvatar = base64Strings.length > 0 ? base64Strings[0] : userData.avatar;

            const response = await axios.put(`http://localhost:8080/user/updateProfile/${userData.id}`, {
                userId: userData.id,
                email: userData.email,
                pseudo: userData.pseudo,
                avatar: updatedAvatar,
                password: userData.password,
            }, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            localStorage.setItem('userData', JSON.stringify(response.data));

            notifications.show('Profile updated successfully!', {
                severity: 'success',
                autoHideDuration: 3000,
            });

            navigate('/profile');
            window.location.reload();
        } catch (err) {
            notifications.show('Failed to update profile. Please try again.', {
                severity: 'error',
                autoHideDuration: 3000,
            });
        }
    };

    return (
        <Container component="main" maxWidth="xs">
            <Box
                sx={{
                    marginTop: 8,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                }}
            >
                <Typography component="h1" variant="h5">
                    Mise à jour du profil
                </Typography>
                <Box component="form" onSubmit={handleSubmit} sx={{ mt: 3 }}>
                    <TextField
                        variant="outlined"
                        margin="normal"
                        required
                        fullWidth
                        id="pseudo"
                        label="Pseudo"
                        name="pseudo"
                        autoComplete="pseudo"
                        autoFocus
                        value={userData.pseudo}
                        onChange={handleChange}
                    />
                    <TextField
                        variant="outlined"
                        margin="normal"
                        required
                        fullWidth
                        id="email"
                        label="Adresse email"
                        name="email"
                        autoComplete="email"
                        value={userData.email}
                        onChange={handleChange}
                        error={!!emailError}
                        helperText={emailError}
                    />
                    <TextField
                        variant="outlined"
                        margin="normal"
                        required
                        fullWidth
                        id="password"
                        label="Mot de passe"
                        name="password"
                        autoComplete="password"
                        value={userData.password}
                        onChange={handleChange}
                        type="password"
                    />
                    <Box
                        sx={{
                            border: '1px solid #333333',
                            borderRadius: '8px',
                            padding: '16px',
                            marginTop: '16px',
                            backgroundColor: '#333333',
                        }}
                    >
                        <Typography
                            variant="h6"
                            sx={{ marginBottom: '16px', fontWeight: 'bold', textAlign: 'center' }}
                        >
                            Mise à jour de l'avatar
                        </Typography>
                        <input
                            type="file"
                            accept="image/*"
                            onChange={(event: ChangeEvent<HTMLInputElement>) => handleFileChange(event.target.files)}
                            style={{ marginTop: '10px' }}
                        />
                        <Box
                            sx={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                margin: '20px 0',
                                maxWidth: '100%',
                            }}
                        >
                            <Box sx={{ flex: 1, height: '1px', backgroundColor: '#ccc' }} />
                            <Typography
                                variant="body1"
                                sx={{ margin: '0 10px', fontWeight: 'bold', color: '#fff' }}
                            >
                                OR
                            </Typography>
                            <Box sx={{ flex: 1, height: '1px', backgroundColor: '#ccc' }} />
                        </Box>
                        <Button
                            type="button"
                            fullWidth
                            variant="contained"
                            color="primary"
                            sx={{ mt: 2, mb: 1 }}
                            onClick={handleChangeAvatar}
                        >
                            Générer un avatar
                        </Button>
                    </Box>
                    <Button
                        type="submit"
                        fullWidth
                        variant="contained"
                        color="primary"
                        sx={{ mt: 2, mb: 2 }}
                    >
                        Sauvegarder
                    </Button>
                </Box>
            </Box>
        </Container>
    );
}