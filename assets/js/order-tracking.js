/**
 * Order Tracking Timeline Simulator (order-tracking.js)
 * Updates progress steps and bar widths based on simulated delivery states.
 */

document.addEventListener('DOMContentLoaded', () => {
  const steps = document.querySelectorAll('.timeline-step');
  const progressActive = document.querySelector('.timeline-progress-active');
  const trackingStatusText = document.getElementById('tracking-status-text');
  const trackingTimeText = document.getElementById('tracking-time-text');
  
  if (!steps.length || !progressActive) return;

  const statuses = [
    { label: 'Order Confirmed', time: 'Arriving in 45 mins', desc: 'We have received your order and the store is preparing your groceries.', progress: '0%' },
    { label: 'Being Prepared', time: 'Arriving in 35 mins', desc: 'Our shopping assistants are selecting the freshest produce and packaging items carefully.', progress: '25%' },
    { label: 'Out for Delivery', time: 'Arriving in 15 mins', desc: 'A friendly delivery driver is on their way with your groceries.', progress: '50%' },
    { label: 'Arriving Soon', time: 'Arriving in 3 mins', desc: 'The delivery vehicle is approaching your block. Prepare to receive.', progress: '75%' },
    { label: 'Delivered', time: 'Delivered successfully', desc: 'Your groceries have been safely delivered to the designated address.', progress: '100%' }
  ];

  let currentStepIdx = 0;

  // Let's set initial state
  updateTimelineState(currentStepIdx);

  // Auto-progress state every 7 seconds for demonstration purposes
  const simulationInterval = setInterval(() => {
    if (currentStepIdx < statuses.length - 1) {
      currentStepIdx++;
      updateTimelineState(currentStepIdx);
    } else {
      clearInterval(simulationInterval);
    }
  }, 7000);

  function updateTimelineState(idx) {
    const activeState = statuses[idx];
    
    // Update progress bar width
    progressActive.style.width = activeState.progress;

    // Update statuses descriptions in text blocks
    if (trackingStatusText) trackingStatusText.textContent = activeState.desc;
    if (trackingTimeText) trackingTimeText.textContent = activeState.time;

    // Update step highlight classes
    steps.forEach((step, sIdx) => {
      if (sIdx <= idx) {
        step.classList.add('active');
        step.setAttribute('aria-current', sIdx === idx ? 'step' : 'false');
      } else {
        step.classList.remove('active');
        step.removeAttribute('aria-current');
      }
    });

    // Fire custom local triggers if GSAP is listening
    window.dispatchEvent(new CustomEvent('trackingStepChanged', { detail: { stepIndex: idx } }));
  }
});
