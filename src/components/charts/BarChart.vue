<template>
  <Bar :data="chartData" :options="chartOptions" />
</template>

<script setup lang="ts">
import { Bar } from 'vue-chartjs'
import { 
  Chart as ChartJS, 
  Title, 
  Tooltip, 
  Legend, 
  BarElement, 
  CategoryScale, 
  LinearScale,
  type ChartData,
  type ChartOptions
} from 'chart.js'
import { computed } from 'vue';

ChartJS.register(Title, Tooltip, Legend, BarElement, CategoryScale, LinearScale)

interface BarChartData {
  labels: string[];
  datasets: {
    label: string;
    backgroundColor: string[];
    borderColor: string[];
    borderWidth: number;
    data: number[];
  }[];
}

const props = defineProps<{
  title: string;
  chartRawData: { activityType: string; totalRevenue: number }[];
}>()

const chartOptions = computed<ChartOptions<'bar'>>(() => ({
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: false,
    },
    title: {
      display: true,
      text: props.title, 
      font: {
        size: 18
      }
    },
    tooltip: {
      callbacks: {
        label: function(context) {
          let label = context.dataset.label || '';
          if (label) {
            label += ': ';
          }
          if (context.parsed.y !== null) {
            label += new Intl.NumberFormat('id-ID', {
              style: 'currency',
              currency: 'IDR',
              minimumFractionDigits: 0
            }).format(context.parsed.y);
          }
          return label;
        }
      }
    }
  },
  scales: {
    y: {
      beginAtZero: true,
      ticks: {
        callback: function(value) {
          return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
            notation: 'compact' 
          }).format(Number(value));
        }
      }
    }
  }
}));

const chartData = computed<ChartData<'bar'>>(() => {
  const labels = props.chartRawData.map(item => item.activityType);
  const data = props.chartRawData.map(item => item.totalRevenue);

  const backgroundColors = [
    'rgba(75, 192, 192, 0.6)', 
    'rgba(255, 159, 64, 0.6)', 
    'rgba(153, 102, 255, 0.6)',
  ];
  const borderColors = [
    'rgb(75, 192, 192)',
    'rgb(255, 159, 64)',
    'rgb(153, 102, 255)',
  ];

  return {
    labels: labels,
    datasets: [
      {
        label: 'Total Revenue',
        backgroundColor: backgroundColors,
        borderColor: borderColors,
        borderWidth: 1,
        data: data,
      },
    ],
  };
});

</script>