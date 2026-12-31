// Editorial exercises are separate from the original tasks in cases.json.
export const exercises = {
  'plan-three-flats': {
    zh: {
      title: '同一张户型图，三款 AI 把沙发放哪了？',
      try: '先在原图上找入户门，再分别走到客厅窗边。对照沙发朝向和门边的过道，哪一版需要绕路？',
      edit: '给下一轮提示词加一条过道宽度约束，再沿原路走一次。',
    },
    en: {
      title: 'One floor plan, three AIs. Where did the sofa go?',
      try: 'Find the front door on the plan. Walk to the living room window in each version. Which sofa makes you take a detour?',
      edit: 'Add a minimum clearance to the prompt, then walk the same route again.',
    },
  },
  'w1379-asia-one-space-city': {
    zh: {
      title: '在太空城，抬头能看见哪条街？',
      try: '转动「轴心联廊」全景，找到头顶的街道。读第二段反馈，看看作者如何安排街区和行人。',
      edit: '固定观察点，只改街区密度。部分设施需另备素材。',
    },
    en: {
      title: 'Find the street above your head',
      try: 'Look up in the axial corridor panorama of Asia One. Read the second prompt for the creator’s changes to the blocks and pedestrians.',
      edit: 'Keep the camera fixed and change block density. Some assets are separate.',
    },
  },
  'yingxian-1056': {
    zh: {
      title: '五层木塔，四个暗层藏在哪？',
      try: '打开 X-ray，沿应县木塔的剖面从下往上数，留意每两层屋檐之间的梁架。',
      edit: '关掉材质，只看楼板和梁架能否区分明层与暗层。',
    },
    en: {
      title: 'Find four hidden floors inside a five-story pagoda',
      try: 'Select X-ray on the Yingxian Pagoda. Count upwards from the base, looking for beams between each pair of eaves.',
      edit: 'Turn off materials. Can you still identify the hidden floors by their beams?',
    },
  },
  'garching-cit': {
    zh: {
      title: '从校园鸟瞰图走进图书馆',
      try: '在 TUM 楼群里从 Overview 切到 Slides，找到中庭的两条滑梯，再切到 Library 看走廊。',
      edit: '只调整窗户间距，从室内检查。有些内部细节是作者推测的。',
    },
    en: {
      title: 'Go from a campus flyover to the library',
      try: 'Switch from Overview to Slides at TUM Garching. Find both slides in the atrium, then select Library and look for the corridor.',
      edit: 'Change the window spacing and inspect it from inside. Some interior details are inferred.',
    },
  },
  'wildsee-walk': {
    zh: {
      title: '短片播完后，接过镜头走到湖边',
      try: '在电脑上点 Play film。片尾按 W 往前走，转身找回刚才镜头里的崖壁和倒影。',
      edit: '把最后一个镜头移到另一块岩石旁，检查接手时的朝向。',
    },
    en: {
      title: 'Walk into the last shot of Wildsee',
      try: 'On a desktop, choose Play film. When it ends, press W and turn around to find the cliff and its reflection.',
      edit: 'Move the final shot beside a different rock. Check where the camera points when you take over.',
    },
  },
  'real-glass': {
    zh: {
      title: '抽掉一组镜片，焦点去哪了？',
      try: '把一组镜片向上拖出光轴，观察黑色棋子的轮廓和远处的光斑。需要支持浮点颜色缓冲的 WebGL 2 浏览器。',
      edit: '保持光圈和机位不变，只改一片镜片的曲率。',
    },
    en: {
      title: 'Pull a lens out of focus',
      try: 'Drag a lens group up off the axis. Watch the black chess piece and the lights behind it. Requires WebGL 2 with floating-point color buffers.',
      edit: 'Fix the aperture and camera position. Change the curvature of a single element.',
    },
  },
};

export function studyViews(record) {
  if (!record.demoViews) return [];
  const { primary, alternates } = record.demoViews;
  return [
    { label: primary, url: record.demoUrl, imageUrl: record.imageUrl },
    ...alternates,
  ];
}
