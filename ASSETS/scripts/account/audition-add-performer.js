import { ensureOwnProfile, mountBasicProfile } from './basic-profile.js?v=20261125-basic-profile';

export function openAuditionAddPerformer(client, user, onSaved) {
  const dialog = document.createElement('dialog');
  dialog.className = 'bts-audition-review bts-audition-add-performer';
  dialog.setAttribute('aria-labelledby', 'audition-add-performer-title');
  const heading = document.createElement('h2');
  heading.id = 'audition-add-performer-title';
  heading.textContent = 'Add a performer';
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'bar-close';
  close.textContent = '×';
  close.setAttribute('aria-label', 'Close add a performer');
  close.onclick = () => dialog.close();
  const body = document.createElement('div');
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  dialog.append(close, heading, body, status);
  dialog.addEventListener('cancel', event => { if (close.disabled) event.preventDefault(); });
  dialog.addEventListener('close', () => dialog.remove(), { once: true });
  document.body.append(dialog);
  dialog.showModal();

  const call = async (action, data = {}) => {
    const { data: result, error } = await client.rpc('bts_circle', { p_action: action, p_data: data });
    if (error) throw error;
    return result;
  };
  const showError = error => { status.textContent = error?.message || 'Something went wrong. Please try again.'; };

  function addToCircle(circleId) {
    body.replaceChildren();
    status.textContent = '';
    mountBasicProfile(client, body, {
      circleId, user,
      onBusy: busy => { close.disabled = busy; },
      onError: showError,
      onSaved: result => {
        dialog.close();
        onSaved(result);
      },
    });
  }

  function createCircle() {
    body.replaceChildren();
    status.textContent = '';
    const form = document.createElement('form');
    const label = document.createElement('label');
    label.textContent = 'Circle name';
    const name = document.createElement('input');
    name.required = true;
    name.maxLength = 120;
    label.append(name);
    const submit = document.createElement('button');
    submit.type = 'submit';
    submit.className = 'bar-primary';
    submit.textContent = 'Create circle';
    form.append(label, submit);
    body.append(form);
    name.focus();
    form.onsubmit = async event => {
      event.preventDefault();
      if (submit.disabled) return;
      if (!name.value.trim()) { status.textContent = 'Enter a circle name.'; return; }
      submit.disabled = close.disabled = true;
      status.textContent = 'Creating your circle…';
      try {
        await ensureOwnProfile(client);
        const circle = await call('create_circle', { name: name.value.trim() });
        addToCircle(circle.id);
      } catch (error) {
        showError(error);
      } finally {
        submit.disabled = close.disabled = false;
      }
    };
  }

  async function chooseCircle() {
    status.textContent = 'Loading your circles…';
    try {
      const snapshot = await call('snapshot');
      if (!dialog.open) return;
      const circles = (snapshot.circles || []).filter(circle => circle.creator);
      if (circles.length === 1) { addToCircle(circles[0].id); return; }
      if (!circles.length) { createCircle(); return; }
      status.textContent = '';
      const intro = document.createElement('p');
      intro.textContent = 'Choose which circle to add the performer to.';
      body.replaceChildren(intro);
      for (const circle of circles) {
        const option = document.createElement('button');
        option.type = 'button';
        option.textContent = circle.name;
        option.onclick = () => addToCircle(circle.id);
        body.append(option);
      }
      const create = document.createElement('button');
      create.type = 'button';
      create.textContent = 'Create a circle';
      create.onclick = createCircle;
      body.append(create);
    } catch (error) {
      showError(error);
      const retry = document.createElement('button');
      retry.type = 'button';
      retry.textContent = 'Try again';
      retry.onclick = () => { retry.remove(); void chooseCircle(); };
      body.replaceChildren(retry);
    }
  }

  void chooseCircle();
}
