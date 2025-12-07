import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Button,
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  AppBar,
  Toolbar,
  IconButton,
  Menu,
  MenuItem,
  Divider,
  Card,
  CardContent,
  useTheme,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import MapIcon from "@mui/icons-material/Map";
import AddIcon from "@mui/icons-material/Add";
import BarChartIcon from "@mui/icons-material/BarChart";
import { useNavigate } from "react-router-dom";
import Carte from "./Carte";
import Gestion from "./GestionPoubelles";
import Statistiques from "./Statistiques";

const drawerWidth = 240;

export default function Dashboard() {
  const navigate = useNavigate();
  const theme = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedMenu, setSelectedMenu] = useState("Carte");
  const [anchorEl, setAnchorEl] = useState(null);
  const [admin, setAdmin] = useState({});

  useEffect(() => {
    const storedAdmin = JSON.parse(localStorage.getItem("admin"));
    if (storedAdmin) setAdmin(storedAdmin);
  }, []);

  const handleDrawerToggle = () => setMenuOpen(!menuOpen);

  const handleMenuClick = (menu) => {
    setSelectedMenu(menu);
    setMenuOpen(false); // fermer le menu après le clic
  };

  const handleUserMenuClick = (event) => setAnchorEl(event.currentTarget);
  const handleUserMenuClose = () => setAnchorEl(null);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("admin");
    navigate("/");
  };

  const drawer = (
    <Box
      sx={{
        background: "linear-gradient(120deg, #dcedc8, #a5d6a7)",
        height: "100%",
        color: "#333",
      }}
    >
      <Toolbar />
      <Divider />
      <List>
        <ListItem button onClick={() => handleMenuClick("Carte")}>
          <ListItemIcon><MapIcon /></ListItemIcon>
          <ListItemText primary="Carte" />
        </ListItem>
        <ListItem button onClick={() => handleMenuClick("Gestion")}>
          <ListItemIcon><AddIcon /></ListItemIcon>
          <ListItemText primary="Gestion des poubelles" />
        </ListItem>
        <ListItem button onClick={() => handleMenuClick("Statistiques")}>
          <ListItemIcon><BarChartIcon /></ListItemIcon>
          <ListItemText primary="Statistiques" />
        </ListItem>
      </List>
    </Box>
  );

  return (
    <Box sx={{ display: "flex", height: "100vh" }}>
      {/* AppBar */}
      <AppBar position="fixed" sx={{ zIndex: theme.zIndex.drawer + 1, backgroundColor: "#a5d6a7" }}>
        <Toolbar sx={{ justifyContent: "space-between" }}>
          <IconButton color="inherit" edge="start" onClick={handleDrawerToggle}>
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" noWrap>
            Gérer les poubelles en ville
          </Typography>
          <Box>
            <Button color="inherit" onClick={handleUserMenuClick}>
              {admin.nom || "Admin"}
            </Button>
            <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleUserMenuClose}>
              <MenuItem onClick={() => { handleUserMenuClose(); handleLogout(); }}>
                Déconnexion
              </MenuItem>
            </Menu>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Drawer */}
      <Drawer
        variant="temporary"
        open={menuOpen}
        onClose={handleDrawerToggle}
        ModalProps={{ keepMounted: true }}
        sx={{
          "& .MuiDrawer-paper": {
            width: drawerWidth,
            boxSizing: "border-box",
            background: "linear-gradient(120deg, #dcedc8, #a5d6a7)",
          },
        }}
      >
        {drawer}
      </Drawer>

      {/* Main Content */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: 3,
          mt: 8,
          width: "100%",
          transition: theme.transitions.create(["margin"], {
            easing: theme.transitions.easing.sharp,
            duration: theme.transitions.duration.enteringScreen,
          }),
        }}
      >
        {selectedMenu === "Carte" && <Carte />}

        {selectedMenu === "Gestion" && <Gestion />}

        {selectedMenu === "Statistiques" && <Statistiques />}
      </Box>
    </Box>
  );
}
