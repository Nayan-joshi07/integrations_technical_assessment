import { useState } from 'react';
import {
    Box,
    TextField,
    Button,
    Typography,
    Paper,
    List,
    ListItem,
    ListItemText,
    Chip,
} from '@mui/material';
import axios from 'axios';

const endpointMapping = {
    'Notion': 'notion',
    'Airtable': 'airtable',
    'HubSpot': 'hubspot',
    'Slack': 'slack',
};

export const DataForm = ({ integrationType, credentials }) => {
    const [loadedData, setLoadedData] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const endpoint = endpointMapping[integrationType];

    const handleLoad = async () => {
        try {
            setIsLoading(true);
            const formData = new FormData();
            formData.append('credentials', JSON.stringify(credentials));
            const response = await axios.post(`https://localhost:8000/integrations/${endpoint}/load`, formData);
            const data = response.data;
            setLoadedData(data);
        } catch (e) {
            alert(e?.response?.data?.detail || e?.message || 'An error occurred while loading data');
        } finally {
            setIsLoading(false);
        }
    }

    const renderFormattedContent = (title) => {
        if (!loadedData || !Array.isArray(loadedData)) return null;
        
        const getChipColor = (type) => {
            const typeColors = {
                'Contact': 'primary',
                'Company': 'success',
                'Deal': 'warning',
                'Ticket': 'error',
                'Quote': 'info',
                'page': 'primary',
                'database': 'success',
                'Base': 'primary',
                'Table': 'success',
            };
            return typeColors[type] || 'default';
        };
        
        return (
            <Box sx={{ mt: 2 }}>
                <Typography variant="h6" sx={{ mb: 2 }}>
                    {title} ({loadedData.length} items)
                </Typography>
                <List>
                    {loadedData.map((item, index) => (
                        <Paper key={index} sx={{ mb: 1, p: 2 }}>
                            <Box display="flex" justifyContent="space-between" alignItems="center">
                                <Box>
                                    <Typography variant="subtitle1" fontWeight="bold">
                                        {item.name || `Item ${index + 1}`}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        Type: {item.type || 'Unknown'}
                                    </Typography>
                                    {item.creation_time && (
                                        <Typography variant="caption" color="text.secondary">
                                            Created: {new Date(item.creation_time).toLocaleString()}
                                        </Typography>
                                    )}
                                    {item.last_modified_time && (
                                        <Typography variant="caption" color="text.secondary" sx={{ ml: 1 }}>
                                            Modified: {new Date(item.last_modified_time).toLocaleString()}
                                        </Typography>
                                    )}
                                </Box>
                                <Chip 
                                    label={item.type || 'Unknown'} 
                                    color={getChipColor(item.type)} 
                                    size="small" 
                                />
                            </Box>
                        </Paper>
                    ))}
                </List>
            </Box>
        );
    }

    return (
        <Box display='flex' justifyContent='center' alignItems='center' flexDirection='column' width='100%'>
            <Box display='flex' flexDirection='column' width='100%'>
                {(integrationType === 'Notion' || integrationType === 'HubSpot' || integrationType === 'Airtable') && loadedData ? (
                    renderFormattedContent(
                        integrationType === 'Notion' ? 'Synced Notion Content' :
                        integrationType === 'HubSpot' ? 'Synced HubSpot Data' :
                        'Synced Airtable Data'
                    )
                ) : (
                    <TextField
                        label="Loaded Data"
                        value={loadedData ? JSON.stringify(loadedData, null, 2) : ''}
                        sx={{mt: 2}}
                        InputLabelProps={{ shrink: true }}
                        disabled
                        multiline
                        rows={10}
                        fullWidth
                    />
                )}
                <Button
                    onClick={handleLoad}
                    sx={{mt: 2}}
                    variant='contained'
                    disabled={isLoading}
                >
                    {isLoading ? 'Loading...' : 'Load Data'}
                </Button>
                <Button
                    onClick={() => setLoadedData(null)}
                    sx={{mt: 1}}
                    variant='contained'
                    disabled={!loadedData || isLoading}
                >
                    Clear Data
                </Button>
            </Box>
        </Box>
    );
}
