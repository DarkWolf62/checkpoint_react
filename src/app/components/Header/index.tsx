import * as React from 'react';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Toolbar from '@mui/material/Toolbar';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import Menu from '@mui/material/Menu';
import MenuIcon from '@mui/icons-material/Menu';
import Container from '@mui/material/Container';
import AdbIcon from '@mui/icons-material/Adb';
import { Avatar, MenuItem, Tooltip, Button } from "@mui/material";
import { useNavigate } from "react-router-dom";
import { useNotifications } from "@toolpad/core/useNotifications";
import PersonAddIcon from '@mui/icons-material/PersonAdd';

/**
 * Header component for the application.
 *
 * This component displays a responsive navigation bar with options for authenticated users,
 * including friend requests, user settings, and logout functionality.
 *
 * @returns {JSX.Element} The rendered Header component.
 */
export function Header() {
    const navigate = useNavigate();
    const [anchorElNav, setAnchorElNav] = React.useState<null | HTMLElement>(null);
    const [anchorElUser, setAnchorElUser] = React.useState<null | HTMLElement>(null);
    const [isAuthenticated, setIsAuthenticated] = React.useState<boolean>(!!localStorage.getItem('authToken'));
    const [user, setUser] = React.useState<{ avatar?: string } | null>(null);
    const notification = useNotifications();

    /**
     * Effect to handle changes in localStorage and update user authentication state.
     */
    React.useEffect(() => {
        const handleStorageChange = () => {
            const storedUser = JSON.parse(localStorage.getItem('userData') || "{}");
            setUser(storedUser);
            setIsAuthenticated(!!localStorage.getItem('authToken'));
        };

        window.addEventListener('storage', handleStorageChange);

        handleStorageChange();

        return () => {
            window.removeEventListener('storage', handleStorageChange);
        };
    }, []);

    /**
     * Opens the navigation menu.
     *
     * @param {React.MouseEvent<HTMLElement>} event - The event triggered by clicking the menu button.
     */
    const handleOpenNavMenu = (event: React.MouseEvent<HTMLElement>) => {
        setAnchorElNav(event.currentTarget);
    };

    /**
     * Closes the navigation menu.
     */
    const handleCloseNavMenu = () => {
        setAnchorElNav(null);
    };

    /**
     * Closes the user menu.
     */
    const handleCloseUserMenu = () => {
        setAnchorElUser(null);
    };

    /**
     * Logs out the user by clearing authentication data and navigating to the login page.
     */
    function handleLogout() {
        console.log('User logged out');
        localStorage.removeItem('authToken');
        localStorage.removeItem('userData');
        setIsAuthenticated(false);
        setUser(null);
        navigate('/login');
        notification.show("Déconnexion réussie!", {
            severity: "success",
            autoHideDuration: 3000,
        });
        window.location.reload();
    }

    const settings = ['Profil', 'Se Déconnecter'];

    /**
     * Navigates to the friend requests page.
     */
    const handleFriendRequests = () => {
        navigate('/friend-requests');
    };

    return (
        <AppBar position="static">
            <Container maxWidth="xl">
                <Toolbar disableGutters>
                    <Typography
                        variant="h6"
                        noWrap
                        component="a"
                        href="/"
                        sx={{
                            mr: 2,
                            display: { xs: 'none', md: 'flex' },
                            fontFamily: 'monospace',
                            fontWeight: 700,
                            letterSpacing: '.3rem',
                            color: 'inherit',
                            textDecoration: 'none',
                        }}
                    >
                        Checkpoint
                    </Typography>

                    <Box sx={{ flexGrow: 1, display: { xs: 'flex', md: 'none' } }}>
                        <IconButton
                            size="large"
                            aria-label="account of current user"
                            aria-controls="menu-appbar"
                            aria-haspopup="true"
                            onClick={handleOpenNavMenu}
                            color="inherit"
                        >
                            <MenuIcon />
                        </IconButton>
                        <Menu
                            id="menu-appbar"
                            anchorEl={anchorElNav}
                            anchorOrigin={{
                                vertical: 'bottom',
                                horizontal: 'left',
                            }}
                            keepMounted
                            transformOrigin={{
                                vertical: 'top',
                                horizontal: 'left',
                            }}
                            open={Boolean(anchorElNav)}
                            onClose={handleCloseNavMenu}
                            sx={{ display: { xs: 'block', md: 'none' } }}
                        >
                            <p>menu</p>
                        </Menu>
                    </Box>

                    <AdbIcon sx={{ display: { xs: 'flex', md: 'none' }, mr: 1 }} />
                    <Typography
                        variant="h5"
                        noWrap
                        component="a"
                        href="#app-bar-with-responsive-menu"
                        sx={{
                            mr: 2,
                            display: { xs: 'flex', md: 'none' },
                            flexGrow: 1,
                            fontFamily: 'monospace',
                            fontWeight: 700,
                            letterSpacing: '.3rem',
                            color: 'inherit',
                            textDecoration: 'none',
                        }}
                    >
                        Checkpoint
                    </Typography>

                    <Box sx={{ flexGrow: 1, display: { xs: 'none', md: 'flex' } }}></Box>

                    {isAuthenticated && (
                        <Button
                            onClick={handleFriendRequests}
                            color="inherit"
                            startIcon={<PersonAddIcon />}
                            sx={{ mr: 2 }}
                        >
                            Demandes d'ami
                        </Button>
                    )}

                    <Box sx={{ flexGrow: 0 }}>
                        {isAuthenticated ? (
                            <Tooltip title={"Paramètres"}>
                                <IconButton onClick={(event) => setAnchorElUser(event.currentTarget)} sx={{ p: 0 }}>
                                    <Avatar alt="User Avatar" src={user?.avatar || '/images/avatar-default.jpg'} />
                                </IconButton>
                            </Tooltip>
                        ) : (
                            <Button color="inherit" onClick={() => navigate('/login')}>
                                Se connecter
                            </Button>
                        )}
                        <Menu
                            sx={{ mt: '45px' }}
                            id="menu-appbar"
                            anchorEl={anchorElUser}
                            anchorOrigin={{
                                vertical: 'top',
                                horizontal: 'right',
                            }}
                            keepMounted
                            transformOrigin={{
                                vertical: 'top',
                                horizontal: 'right',
                            }}
                            open={Boolean(anchorElUser)}
                            onClose={handleCloseUserMenu}
                        >
                            {settings.map((setting) => (
                                <MenuItem key={setting} onClick={() => {
                                    handleCloseUserMenu();
                                    switch (setting) {
                                        case 'Profil':
                                            navigate('/profile');
                                            break;
                                        case 'Se Déconnecter':
                                            handleLogout();
                                            break;
                                    }
                                }}>
                                    <Typography sx={{ textAlign: 'center' }}>{setting}</Typography>
                                </MenuItem>
                            ))}
                        </Menu>
                    </Box>
                </Toolbar>
            </Container>
        </AppBar>
    );
}