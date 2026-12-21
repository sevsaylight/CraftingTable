import { useState } from 'react';
import { Box, Container, Paper, Stack, Tab, Tabs, Typography } from '@mui/material';
import StorefrontIcon from '@mui/icons-material/Storefront';
import Inventory2Icon from '@mui/icons-material/Inventory2';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import QuestionAnswerIcon from '@mui/icons-material/QuestionAnswer';
import AdminCatalogTab from './AdminCatalogTab';
import AdminInventoryTab from './AdminInventoryTab';
import AdminOrdersTab from './AdminOrdersTab';
import AdminQuestionsTab from './AdminQuestionsTab';

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState(0);

  return (
    <Container maxWidth="lg">
      <Stack spacing={3}>
        <Box>
          <Typography variant="h4" component="h1">
            Admin Panel
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage CraftingTable products, inventory levels, customer orders, and Q&amp;A replies.
          </Typography>
        </Box>

        <Paper variant="outlined">
          <Tabs
            value={activeTab}
            onChange={(_, nextValue) => setActiveTab(nextValue)}
            variant="scrollable"
            scrollButtons="auto"
            allowScrollButtonsMobile
            aria-label="Admin management sections"
            sx={{ borderBottom: 1, borderColor: 'divider', px: { xs: 0.5, sm: 2 } }}
          >
            <Tab icon={<StorefrontIcon />} iconPosition="start" label="Catalog" />
            <Tab icon={<Inventory2Icon />} iconPosition="start" label="Inventory" />
            <Tab icon={<ReceiptLongIcon />} iconPosition="start" label="Orders" />
            <Tab icon={<QuestionAnswerIcon />} iconPosition="start" label="Support Q&A" />
          </Tabs>

          <Box sx={{ p: { xs: 2, md: 3 } }}>
            {activeTab === 0 && <AdminCatalogTab />}
            {activeTab === 1 && <AdminInventoryTab />}
            {activeTab === 2 && <AdminOrdersTab />}
            {activeTab === 3 && <AdminQuestionsTab />}
          </Box>
        </Paper>
      </Stack>
    </Container>
  );
}
