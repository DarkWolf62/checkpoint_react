import * as React from 'react';
import { TextField, Button, Container, Typography, Box } from '@mui/material';
import { useLocation, useNavigate } from 'react-router-dom';
import { useNotifications } from '@toolpad/core/useNotifications';
import { useAtom } from 'jotai';
import { base64StringsAtom, clearStoreAtom, handleFileChangeAtom } from '../../Tools/base64ConvertImg';
import userService from '../../services/UserService';
import { fetchUserInfoAtom, userConnected } from '../../Stores/UserConnectedStore';
import authService from '../../services/AuthService';
import { UpbloadImg } from '../../components/share/UploadImg/UploadImg';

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
   const [userCon] = useAtom(userConnected);
    const [, fetchUserCon] = useAtom(fetchUserInfoAtom);
   
    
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
            const token = authService.getToken();
            if (!token) {
                navigate('/login');
                return;
            }

            try {

                const { email, pseudo, userId } = userCon ?? {};
                setUserData((prevData) => ({
                    ...prevData,
                    id : userId ?? "",
                    email: email ?? '',
                    pseudo: pseudo ?? '',
                }));

            } catch (error) {
                console.error('Erreur lors de la récupération des données utilisateur :', error);
                navigate('/login');
            }
        };

        fetchUserIdAndData();
    }, [navigate, userCon, userCon?.userId]);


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

        notifications.show('Avatar modifié avec succès !', {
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
                setEmailError('Adresse mail invalide');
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
        if (!authService.getToken()) {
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
            const response = userService.updateUserProfile(userData.id, {
                userId: userData.id,
                email: userData.email,
                pseudo: userData.pseudo,
                avatar: base64Strings[0] ?? userData.avatar,
                password: userData.password,
            }) 
            await fetchUserCon()
            console.log('Profile updated successfully:', response);

            notifications.show('Profile updated successfully!', {
                severity: 'success',
                autoHideDuration: 3000,
            });

            navigate('/profile');
            window.location.reload()
            
        } catch {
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
                    Modification du profil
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
                        label="Email Address"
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
                        label="password"
                        name="password"
                        autoComplete="password"
                        value={userData.password}
                        onChange={handleChange}
                    />
                    <div>
                        <UpbloadImg
                            title="Modification d'avatar"
                            handleFileChange={handleFileChange}
                            handleChangeImg={handleChangeAvatar}
                        />
                    </div>
                    <Button
                        type="submit"
                        fullWidth
                        variant="contained"
                        color="primary"
                        sx={{ mt: 2, mb: 2 }}
                    >
                        Enregistrer
                    </Button>
                </Box>
            </Box>
        </Container>
    );
}