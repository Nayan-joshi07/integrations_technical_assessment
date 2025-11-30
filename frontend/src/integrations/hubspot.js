// hubspot.js

import { useState, useEffect } from 'react';
import {
    Box,
    Button,
    CircularProgress
} from '@mui/material';
import axios from 'axios';

export const HubSpotIntegration = ({ user, org, integrationParams, setIntegrationParams }) => {
    const [isConnected, setIsConnected] = useState(false);
    const [isConnecting, setIsConnecting] = useState(false);

    // Function to open OAuth in a new window
    const handleConnectClick = async () => {
        try {
            setIsConnecting(true);
            const formData = new FormData();
            formData.append('user_id', user);
            formData.append('org_id', org);
            const response = await axios.post(`https://localhost:8000/integrations/hubspot/authorize`, formData);
            const authURL = response?.data;

            const newWindow = window.open(authURL, 'HubSpot Authorization', 'width=600, height=600');

            // Polling for the window to close
            const pollTimer = window.setInterval(() => {
                if (newWindow?.closed !== false) { 
                    window.clearInterval(pollTimer);
                    handleWindowClosed();
                }
            }, 200);
        } catch (e) {
            setIsConnecting(false);
            alert(e?.response?.data?.detail || e?.message || 'An error occurred');
        }
    }

    // Function to handle logic when the OAuth window closes
    const handleWindowClosed = async () => {
        // Wait a bit for the OAuth callback to complete and store credentials
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // Retry up to 5 times with delays
        const maxRetries = 5;
        const retryDelay = 1000; // 1 second
        
        for (let attempt = 0; attempt < maxRetries; attempt++) {
            try {
                const formData = new FormData();
                formData.append('user_id', user);
                formData.append('org_id', org);
                const response = await axios.post(`https://localhost:8000/integrations/hubspot/credentials`, formData);
                const credentials = response.data; 
                if (credentials) {
                    setIsConnecting(false);
                    setIsConnected(true);
                    setIntegrationParams(prev => ({ ...prev, credentials: credentials, type: 'HubSpot' }));
                    return; // Success, exit the function
                }
            } catch (e) {
                // If it's the last attempt, show the error
                if (attempt === maxRetries - 1) {
                    setIsConnecting(false);
                    alert(e?.response?.data?.detail || 'Failed to retrieve credentials. Please try connecting again.');
                    return;
                }
                // Otherwise, wait and retry
                await new Promise(resolve => setTimeout(resolve, retryDelay));
            }
        }
        
        setIsConnecting(false);
    }

    useEffect(() => {
        setIsConnected(integrationParams?.credentials ? true : false)
    }, [integrationParams?.credentials]);

    return (
        <>
        <Box sx={{mt: 2}}>
            Parameters
            <Box display='flex' alignItems='center' justifyContent='center' sx={{mt: 2}}>
                <Button 
                    variant='contained' 
                    onClick={isConnected ? () => {} :handleConnectClick}
                    color={isConnected ? 'success' : 'primary'}
                    disabled={isConnecting}
                    style={{
                        pointerEvents: isConnected ? 'none' : 'auto',
                        cursor: isConnected ? 'default' : 'pointer',
                        opacity: isConnected ? 1 : undefined
                    }}
                >
                    {isConnected ? 'HubSpot Connected' : isConnecting ? <CircularProgress size={20} /> : 'Connect to HubSpot'}
                </Button>
            </Box>
        </Box>
      </>
    );
}


