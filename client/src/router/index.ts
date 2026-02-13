import DashboardView from '../views/DashboardView.vue';
import TicketQueueView from '../views/TicketQueueView.vue';
import TicketDetailView from '../views/TicketDetailView.vue';
import CreateTicketView from '../views/CreateTicketView.vue';
import ApprovedView from '../views/ApprovedView.vue';
import PartnersView from '../views/PartnersView.vue';
import {createRouter, createWebHistory, type RouteRecordRaw} from "vue-router";

const routes: Array<RouteRecordRaw> = [
  { path: '/', name: 'dashboard', component: DashboardView },
  { path: '/tickets', name: 'tickets', component: TicketQueueView },
  { path: '/tickets/:id', name: 'ticket-detail', component: TicketDetailView, props: true },
  { path: '/create', name: 'create-ticket', component: CreateTicketView },
  { path: '/approved', name: 'approved', component: ApprovedView },
  { path: '/partners', name: 'partners', component: PartnersView },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  linkActiveClass: 'active',
});

export default router;
